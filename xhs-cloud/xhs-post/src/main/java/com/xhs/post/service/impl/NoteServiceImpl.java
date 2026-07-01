package com.xhs.post.service.impl;

import cn.dev33.satoken.stp.StpUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.xhs.framework.Result;
import com.xhs.framework.dto.UserDTO;
import com.xhs.post.dto.PublishDTO;
import com.xhs.post.entity.Note;
import com.xhs.post.entity.NoteMedia;
import com.xhs.post.feign.UserFeignClient;
import com.xhs.post.mapper.NoteMapper;
import com.xhs.post.service.NoteMediaService;
import com.xhs.post.service.NoteService;
import com.xhs.post.vo.FeedVO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 笔记业务实现
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NoteServiceImpl extends ServiceImpl<NoteMapper, Note> implements NoteService {

    private final NoteMediaService noteMediaService;
    private final UserFeignClient userFeignClient;
    private final StringRedisTemplate stringRedisTemplate;

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final String LIKES_SET_KEY = "xhs:post:likes:%d";
    private static final String LIKE_COUNT_KEY = "xhs:post:like_count:%d";

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long publishNote(PublishDTO dto, Long userId) {

        // 1. 保存笔记主体
        Note note = new Note();
        note.setUserId(userId);
        note.setTitle(dto.getTitle());
        note.setContent(dto.getContent());
        note.setType(dto.getType());
        note.setStatus(1); // 默认已发布

        this.save(note);
        log.info("笔记主体已保存: noteId={}, userId={}", note.getId(), userId);

        // 2. 批量插入媒体资源（图片/视频 URL）
        List<NoteMedia> mediaList = new ArrayList<>();
        List<String> mediaUrls = dto.getMediaUrls();
        for (int i = 0; i < mediaUrls.size(); i++) {
            NoteMedia media = new NoteMedia();
            media.setNoteId(note.getId());
            media.setMediaUrl(mediaUrls.get(i));
            media.setSortOrder(i + 1);
            mediaList.add(media);
        }

        noteMediaService.saveBatch(mediaList);
        log.info("媒体资源已关联: noteId={}, 数量={}", note.getId(), mediaList.size());

        return note.getId();
    }

    @Override
    public Page<FeedVO> feedPage(int pageNo, int pageSize) {
        // ── 第一步：分页查询最新笔记（已发布状态） ──
        Page<Note> notePage = this.page(
                new Page<>(pageNo, pageSize),
                new LambdaQueryWrapper<Note>()
                        .eq(Note::getStatus, 1)
                        .orderByDesc(Note::getCreateTime)
        );

        List<Note> notes = notePage.getRecords();
        if (notes.isEmpty()) {
            Page<FeedVO> emptyPage = new Page<>(pageNo, pageSize, 0);
            emptyPage.setRecords(Collections.emptyList());
            return emptyPage;
        }

        // ── 第二步：提取去重后的作者 ID 和笔记 ID ──
        Set<Long> userIdSet = notes.stream()
                .map(Note::getUserId)
                .collect(Collectors.toSet());
        List<Long> userIds = new ArrayList<>(userIdSet);

        List<Long> noteIds = notes.stream().map(Note::getId).collect(Collectors.toList());

        // ── 第三步：RPC 调用 User 服务批量查询用户信息 ──
        Map<Long, UserDTO> userMap = Collections.emptyMap();
        try {
            Result<List<UserDTO>> result = userFeignClient.findByIds(userIds);
            if (result != null && result.getCode() == 200 && result.getData() != null) {
                userMap = result.getData().stream()
                        .collect(Collectors.toMap(UserDTO::getId, u -> u, (a, b) -> a));
            } else {
                log.warn("Feign 调用查询用户信息失败: code={}", result != null ? result.getCode() : null);
            }
        } catch (Exception e) {
            log.error("Feign 调用异常，降级处理: {}", e.getMessage());
        }

        // ── 第四步：批量查询每个笔记的首张图片 ──
        Map<Long, String> coverMap = getCoverUrlMap(noteIds);

        // ── 第五步：批量查询点赞数和当前用户点赞状态（Redis） ──
        Map<Long, Long> likeCountMap = getLikeCountMap(noteIds);
        Map<Long, Boolean> likedMap = getLikedMap(noteIds);

        // ── 第六步：组装 FeedVO ──
        Map<Long, UserDTO> finalUserMap = userMap;
        List<FeedVO> feedList = notes.stream()
                .map(note -> {
                    UserDTO user = finalUserMap.get(note.getUserId());
                    return FeedVO.builder()
                            .noteId(note.getId())
                            .title(note.getTitle())
                            .summary(summarize(note.getContent(), 100))
                            .type(note.getType())
                            .coverUrl(coverMap.getOrDefault(note.getId(), ""))
                            .likeCount(likeCountMap.getOrDefault(note.getId(), 0L))
                            .isLiked(likedMap.getOrDefault(note.getId(), false))
                            .createTime(note.getCreateTime() != null
                                    ? note.getCreateTime().format(FMT) : "")
                            .author(FeedVO.AuthorVO.builder()
                                    .userId(note.getUserId())
                                    .nickname(user != null ? user.getNickname() : "未知用户")
                                    .avatar(user != null ? user.getAvatar() : "")
                                    .build())
                            .build();
                })
                .collect(Collectors.toList());

        Page<FeedVO> resultPage = new Page<>(pageNo, pageSize, notePage.getTotal());
        resultPage.setRecords(feedList);
        return resultPage;
    }

    /**
     * 批量获取笔记点赞数（Redis Counter）
     */
    private Map<Long, Long> getLikeCountMap(List<Long> noteIds) {
        if (noteIds.isEmpty()) return Collections.emptyMap();
        return noteIds.stream()
                .collect(Collectors.toMap(
                        id -> id,
                        id -> {
                            String countStr = stringRedisTemplate.opsForValue()
                                    .get(String.format(LIKE_COUNT_KEY, id));
                            return countStr != null ? Long.parseLong(countStr) : 0L;
                        },
                        (a, b) -> a
                ));
    }

    /**
     * 批量判断当前登录用户是否已点赞（Redis Set SISMEMBER）
     */
    private Map<Long, Boolean> getLikedMap(List<Long> noteIds) {
        if (noteIds.isEmpty()) return Collections.emptyMap();

        // 获取当前登录用户 ID（无登录态时视为全部未点赞）
        Long currentUserId;
        try {
            currentUserId = StpUtil.getLoginIdAsLong();
        } catch (Exception e) {
            return noteIds.stream().collect(Collectors.toMap(id -> id, id -> false));
        }

        String userIdStr = currentUserId.toString();
        return noteIds.stream()
                .collect(Collectors.toMap(
                        id -> id,
                        id -> {
                            Boolean isMember = stringRedisTemplate.opsForSet()
                                    .isMember(String.format(LIKES_SET_KEY, id), userIdStr);
                            return Boolean.TRUE.equals(isMember);
                        },
                        (a, b) -> a
                ));
    }

    /**
     * 批量获取笔记的首张封面图
     */
    private Map<Long, String> getCoverUrlMap(List<Long> noteIds) {
        if (noteIds.isEmpty()) return Collections.emptyMap();

        List<NoteMedia> mediaList = noteMediaService.list(
                new LambdaQueryWrapper<NoteMedia>()
                        .in(NoteMedia::getNoteId, noteIds)
                        .eq(NoteMedia::getSortOrder, 1)  // 首张图片的 sort_order = 1
        );

        return mediaList.stream()
                .collect(Collectors.toMap(
                        NoteMedia::getNoteId,
                        NoteMedia::getMediaUrl,
                        (a, b) -> a
                ));
    }

    /**
     * 正文截取摘要
     */
    private String summarize(String content, int maxLen) {
        if (content == null) return "";
        return content.length() > maxLen ? content.substring(0, maxLen) + "..." : content;
    }
}

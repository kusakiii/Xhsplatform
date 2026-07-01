package com.xhs.post.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.xhs.framework.Result;
import com.xhs.post.dto.PublishDTO;
import com.xhs.post.service.NoteService;
import com.xhs.post.vo.FeedVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * 笔记控制器
 * <p>
 * 所有接口依赖网关透传的 X-User-Id Header 标识当前登录用户。
 */
@Slf4j
@RestController
@RequestMapping("/post")
@RequiredArgsConstructor
public class PostController {

    private final NoteService noteService;

    /**
     * 发布笔记
     * <p>
     * 接收网关透传的用户 ID，调用 Service 层事务方法完成笔记发布。
     *
     * @param userId 网关透传的登录用户 ID
     * @param dto    笔记发布请求体（标题、内容、类型、图片URL列表）
     */
    @PostMapping("/publish")
    public Result<Map<String, Object>> publish(
            @RequestHeader("X-User-Id") Long userId,
            @RequestBody @Valid PublishDTO dto) {

        log.info("收到发布请求: userId={}, title={}, imageCount={}",
                userId, dto.getTitle(), dto.getMediaUrls().size());

        Long noteId = noteService.publishNote(dto, userId);

        Map<String, Object> data = new HashMap<>();
        data.put("noteId", noteId);
        data.put("title", dto.getTitle());
        data.put("mediaCount", dto.getMediaUrls().size());

        log.info("笔记发布成功: noteId={}, userId={}", noteId, userId);
        return Result.success("笔记发布成功", data);
    }

    /**
     * 首页瀑布流 Feed 分页查询
     * <p>
     * 聚合笔记信息 + 首图URL + 作者昵称/头像，通过 OpenFeign
     * 调用 xhs-user 服务的内部接口拼装完整 Feed 卡片。
     *
     * @param pageNo   页码（默认 1）
     * @param pageSize 每页条数（默认 10）
     */
    @GetMapping("/feed")
    public Result<Map<String, Object>> feed(
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "10") int pageSize) {

        Page<FeedVO> page = noteService.feedPage(pageNo, pageSize);

        Map<String, Object> data = new HashMap<>();
        data.put("total", page.getTotal());
        data.put("pages", page.getPages());
        data.put("current", page.getCurrent());
        data.put("size", page.getSize());
        data.put("records", page.getRecords());

        return Result.success(data);
    }
}

package com.xhs.interaction.controller;

import com.xhs.framework.Result;
import com.xhs.interaction.service.LikeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * 互动控制器
 * <p>
 * 点赞/评论/收藏等互动行为，用户身份通过网关透传的 X-User-Id 获取。
 */
@Slf4j
@RestController
@RequestMapping("/interaction")
@RequiredArgsConstructor
public class InteractionController {

    private final LikeService likeService;

    /**
     * 点赞 / 取消点赞
     * <p>
     * POST /interaction/like/{noteId}
     * Header: X-User-Id（网关透传的登录用户 ID）
     *
     * @param noteId 笔记 ID
     * @param userId 当前登录用户 ID（来自网关）
     */
    @PostMapping("/like/{noteId}")
    public Result<Map<String, Object>> like(
            @PathVariable Long noteId,
            @RequestHeader("X-User-Id") Long userId) {

        log.info("收到点赞请求: noteId={}, userId={}", noteId, userId);

        try {
            likeService.likeNote(noteId, userId);
        } catch (RuntimeException e) {
            return Result.fail(400, e.getMessage());
        }

        long likeCount = likeService.getLikeCount(noteId);

        Map<String, Object> data = new HashMap<>();
        data.put("noteId", noteId);
        data.put("likeCount", likeCount);
        data.put("liked", true);

        return Result.success("点赞成功", data);
    }
}

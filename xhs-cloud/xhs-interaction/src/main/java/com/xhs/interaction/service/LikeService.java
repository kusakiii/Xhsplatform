package com.xhs.interaction.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

/**
 * 高并发点赞服务（Redis 为核心）
 * <p>
 * 核心设计：
 * 1. Redis Set 去重：保证同一用户对同一笔记只能点赞一次
 * 2. Redis Counter 计数：原子增量操作，支持高并发
 * 3. 异步落库：通过 {@link AsyncLikeDbService} 不阻塞主流程
 ///*------/*/*- * <p>
 * 数据结构：
 * <pre>
 *   xhs:post:likes:{noteId}       → Set〈userId〉       （已点赞用户集合）
 *   xhs:post:like_count:{noteId}  → String             （点赞总数）
 * </pre>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LikeService {

    private final StringRedisTemplate redisTemplate;
    private final AsyncLikeDbService asyncLikeDbService;

    private static final String LIKES_SET_KEY = "xhs:post:likes:%d";
    private static final String LIKE_COUNT_KEY = "xhs:post:like_count:%d";

    /**
     * 点赞笔记（高并发核心方法）
     *
     * <p>执行步骤：
     * <ol>
     *   <li>Redis Set.add(noteId, userId)：判断是否已点赞</li>
     *   <li>已点赞 → 抛出业务异常</li>
     *   <li>未点赞 → Count 原子 +1</li>
     *   <li>异步落库 → 立即返回 true</li>
     * </ol>
     *
     * @param noteId 笔记 ID
     * @param userId 点赞用户 ID（网关透传）
     * @return true 点赞成功
     * @throws RuntimeException 已点过赞
     */
    public boolean likeNote(Long noteId, Long userId) {
        String setKey = String.format(LIKES_SET_KEY, noteId);
        String countKey = String.format(LIKE_COUNT_KEY, noteId);

        // ── Step 1：Redis Set 去重 ──
        // SADD 返回 1 表示新增成功，0 表示元素已存在
        Long added = redisTemplate.opsForSet().add(setKey, userId.toString());

        if (added == null || added == 0) {
            log.warn("用户已点过赞: noteId={}, userId={}", noteId, userId);
            throw new RuntimeException("您已经点过赞了");
        }

        // ── Step 2：点赞计数原子 +1 ──
        redisTemplate.opsForValue().increment(countKey, 1);

        log.info("点赞成功(Redis): noteId={}, userId={}, count={}",
                noteId, userId, getLikeCount(noteId));

        // ── Step 3：异步落库（不阻塞主线程） ──
        asyncLikeDbService.saveLikeRecord(noteId, userId);

        return true;
    }

    /**
     * 获取笔记的点赞总数
     */
    public long getLikeCount(Long noteId) {
        String countKey = String.format(LIKE_COUNT_KEY, noteId);
        String countStr = redisTemplate.opsForValue().get(countKey);
        return countStr != null ? Long.parseLong(countStr) : 0L;
    }

    /**
     * 判断用户是否已点赞
     */
    public boolean isLiked(Long noteId, Long userId) {
        String setKey = String.format(LIKES_SET_KEY, noteId);
        Boolean isMember = redisTemplate.opsForSet().isMember(setKey, userId.toString());
        return Boolean.TRUE.equals(isMember);
    }
}

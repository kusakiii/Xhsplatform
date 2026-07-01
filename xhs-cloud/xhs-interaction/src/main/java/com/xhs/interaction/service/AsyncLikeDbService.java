package com.xhs.interaction.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xhs.interaction.entity.LikeRecord;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * 异步点赞落库服务
 * <p>
 * 点赞的主体逻辑在 Redis 中毫秒级完成，数据库写入通过 @Async 异步执行，
 * 不阻塞主线程，实现高并发下的低延迟响应。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AsyncLikeDbService {

    private final LikeRecordService likeRecordService;

    /**
     * 异步将点赞记录写入 MySQL
     * <p>
     * 利用 MyBatis-Plus 的 saveOrUpdate 实现：
     * - 如果（note_id, user_id）联合唯一索引冲突 → UPDATE status = 1
     * - 否则 → INSERT 新记录
     *
     * @param noteId 笔记 ID
     * @param userId 用户 ID
     */
    @Async
    public void saveLikeRecord(Long noteId, Long userId) {
        try {
            // 查询是否已有记录
            LikeRecord existing = likeRecordService.getOne(
                    new LambdaQueryWrapper<LikeRecord>()
                            .eq(LikeRecord::getNoteId, noteId)
                            .eq(LikeRecord::getUserId, userId)
            );

            LikeRecord record;
            if (existing != null) {
                // 已有记录，更新状态为点赞
                existing.setStatus(1);
                likeRecordService.updateById(existing);
                log.debug("异步更新点赞记录: noteId={}, userId={}", noteId, userId);
            } else {
                // 新纪录
                record = new LikeRecord();
                record.setNoteId(noteId);
                record.setUserId(userId);
                record.setStatus(1);
                likeRecordService.save(record);
                log.debug("异步插入点赞记录: noteId={}, userId={}", noteId, userId);
            }
        } catch (Exception e) {
            // 异步落库失败仅记录日志，不影响主流程
            log.error("异步落库异常: noteId={}, userId={}", noteId, userId, e);
        }
    }

    /**
     * 获取笔记的点赞数（从 Redis Count Key 读取）
     */
    public long getLikeCount(Long noteId) {
        // 这个由 LikeService 的 redisTemplate 提供，此处仅作占位
        return 0L;
    }
}

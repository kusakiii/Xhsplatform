package com.xhs.post.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.xhs.post.dto.PublishDTO;
import com.xhs.post.entity.Note;
import com.xhs.post.vo.FeedVO;

/**
 * 笔记业务接口
 */
public interface NoteService extends IService<Note> {

    /**
     * 发布笔记
     * <p>
     * 事务操作：先保存笔记主体 → 再批量插入媒体资源
     *
     * @param dto    发布请求 DTO
     * @param userId 作者用户 ID（从网关 X-User-Id Header 透传）
     * @return 新创建的笔记 ID
     */
    Long publishNote(PublishDTO dto, Long userId);

    /**
     * 首页瀑布流 Feed 分页查询
     * <p>
     * 查询最新笔记 → 提取作者 ID → RPC 查用户信息 → 拼装 FeedVO
     *
     * @param pageNo   页码
     * @param pageSize 每页条数
     * @return FeedVO 分页结果
     */
    Page<FeedVO> feedPage(int pageNo, int pageSize);
}

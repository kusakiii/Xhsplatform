package com.xhs.post.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 笔记媒体资源实体
 */
@Data
@TableName("t_note_media")
public class NoteMedia {

    /** 主键ID（MyBatis-Plus 自动生成雪花ID） */
    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    /** 关联笔记ID */
    private Long noteId;

    /** 媒体资源URL */
    private String mediaUrl;

    /** 排序序号 */
    private Integer sortOrder;

    /** 创建时间 */
    private LocalDateTime createTime;
}

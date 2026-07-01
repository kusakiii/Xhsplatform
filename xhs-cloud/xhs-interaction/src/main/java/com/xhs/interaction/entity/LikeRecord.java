package com.xhs.interaction.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 点赞记录实体（映射 t_like_record）
 */
@Data
@TableName("t_like_record")
public class LikeRecord {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 笔记ID */
    private Long noteId;

    /** 用户ID */
    private Long userId;

    /** 状态（1=点赞 0=取消点赞） */
    private Integer status;

    /** 创建时间 */
    private LocalDateTime createTime;

    /** 更新时间 */
    private LocalDateTime updateTime;
}

package com.xhs.post.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 笔记实体
 */
@Data
@TableName("t_note")
public class Note {

    /** 笔记ID（MyBatis-Plus 自动生成雪花ID） */
    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    /** 作者用户ID */
    private Long userId;

    /** 笔记标题 */
    private String title;

    /** 笔记正文内容 */
    private String content;

    /** 笔记类型（1=图文 2=视频） */
    private Integer type;

    /** 状态（0=草稿 1=已发布 2=已下架） */
    private Integer status;

    /** 创建时间 */
    private LocalDateTime createTime;

    /** 更新时间 */
    private LocalDateTime updateTime;
}

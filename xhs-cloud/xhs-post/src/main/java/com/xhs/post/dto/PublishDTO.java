package com.xhs.post.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

/**
 * 笔记发布请求 DTO
 */
@Data
public class PublishDTO {

    /** 笔记标题 */
    @NotBlank(message = "标题不能为空")
    private String title;

    /** 笔记正文内容 */
    @NotBlank(message = "内容不能为空")
    private String content;

    /** 笔记类型（1=图文 2=视频） */
    @NotNull(message = "笔记类型不能为空")
    private Integer type;

    /** 媒体资源 URL 列表（图片/视频） */
    @NotEmpty(message = "至少需要上传一张图片或视频封面")
    private List<String> mediaUrls;
}

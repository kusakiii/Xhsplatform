package com.xhs.post.vo;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 首页瀑布流 Feed 视图对象
 * <p>
 * 聚合笔记信息 + 首图 URL + 作者信息（来自 Feign 远程调用 xhs-user）。
 */
@Data
@Builder
public class FeedVO {

    /** 笔记 ID */
    private Long noteId;

    /** 笔记标题 */
    private String title;

    /** 笔记正文（截取前 100 字符） */
    private String summary;

    /** 笔记类型（1=图文 2=视频） */
    private Integer type;

    /** 首张图片/视频封面 URL */
    private String coverUrl;

    /** 发布时间 */
    private String createTime;

    /** 点赞数 */
    private Long likeCount;

    /** 当前登录用户是否已点赞 */
    private Boolean isLiked;

    /** 作者信息（跨服务聚合：xhs-post → xhs-user） */
    private AuthorVO author;

    /**
     * 作者视图（来自 xhs-user 的 Feign 调用）
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuthorVO {
        private Long userId;
        private String nickname;
        private String avatar;
    }
}

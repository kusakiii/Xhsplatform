-- =============================================================
-- XHS Cloud 笔记服务（xhs-post）数据库初始化脚本
-- =============================================================

CREATE DATABASE IF NOT EXISTS xhs_post_db
    DEFAULT CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE xhs_post_db;

-- ----------------------------
-- 1. 笔记表
-- ----------------------------
DROP TABLE IF EXISTS t_note;
CREATE TABLE t_note (
    id          BIGINT        NOT NULL AUTO_INCREMENT COMMENT '笔记ID',
    user_id     BIGINT        NOT NULL                   COMMENT '作者用户ID',
    title       VARCHAR(128)  NOT NULL                   COMMENT '笔记标题',
    content     TEXT          DEFAULT NULL               COMMENT '笔记正文内容',
    type        TINYINT       NOT NULL DEFAULT 1         COMMENT '笔记类型（1=图文 2=视频）',
    status      TINYINT       NOT NULL DEFAULT 1         COMMENT '状态（0=草稿 1=已发布 2=已下架）',
    create_time DATETIME      DEFAULT CURRENT_TIMESTAMP  COMMENT '创建时间',
    update_time DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记表';

-- ----------------------------
-- 2. 笔记媒体资源表
-- ----------------------------
DROP TABLE IF EXISTS t_note_media;
CREATE TABLE t_note_media (
    id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    note_id     BIGINT       NOT NULL                  COMMENT '关联笔记ID',
    media_url   VARCHAR(512) NOT NULL                  COMMENT '媒体资源URL',
    sort_order  INT          NOT NULL DEFAULT 0        COMMENT '排序序号',
    create_time DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (id),
    KEY idx_note_id (note_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记媒体资源表';

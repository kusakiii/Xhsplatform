-- =============================================================
-- XHS Cloud 互动服务（xhs-interaction）数据库初始化
-- =============================================================

CREATE DATABASE IF NOT EXISTS xhs_interaction_db
    DEFAULT CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE xhs_interaction_db;

-- ----------------------------
-- 1. 点赞记录表
-- ----------------------------
DROP TABLE IF EXISTS t_like_record;
CREATE TABLE t_like_record (
    id          BIGINT   NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    note_id     BIGINT   NOT NULL                   COMMENT '笔记ID',
    user_id     BIGINT   NOT NULL                   COMMENT '用户ID',
    status      TINYINT  NOT NULL DEFAULT 1         COMMENT '点赞状态（1=点赞 0=取消点赞）',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP  COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_note_user (note_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='点赞记录表';

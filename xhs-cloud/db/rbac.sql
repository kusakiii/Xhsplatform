-- =============================================================
-- XHS Cloud RBAC 权限模型初始化脚本
-- 五张核心表：t_user、t_role、t_permission、t_user_role、t_role_permission
-- =============================================================

CREATE DATABASE IF NOT EXISTS xhs_cloud DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE xhs_cloud;

-- ----------------------------
-- 1. 用户表
-- ----------------------------
DROP TABLE IF EXISTS t_user;
CREATE TABLE t_user (
    id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '用户ID',
    username    VARCHAR(64)  NOT NULL                COMMENT '用户名',
    phone       VARCHAR(20)  NOT NULL                COMMENT '手机号',
    password    VARCHAR(128) NOT NULL                COMMENT '密码（BCrypt 加密）',
    avatar      VARCHAR(256) DEFAULT NULL            COMMENT '头像URL',
    status      TINYINT      DEFAULT 1               COMMENT '状态（0=禁用 1=启用）',
    create_time DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted     TINYINT      DEFAULT 0               COMMENT '逻辑删除（0=未删除 1=已删除）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ----------------------------
-- 2. 角色表
-- ----------------------------
DROP TABLE IF EXISTS t_role;
CREATE TABLE t_role (
    id          BIGINT      NOT NULL AUTO_INCREMENT COMMENT '角色ID',
    name        VARCHAR(64) NOT NULL                COMMENT '角色名称',
    code        VARCHAR(64) NOT NULL                COMMENT '角色编码（如 admin, user）',
    description VARCHAR(256) DEFAULT NULL           COMMENT '角色描述',
    create_time DATETIME    DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- ----------------------------
-- 3. 权限表
-- ----------------------------
DROP TABLE IF EXISTS t_permission;
CREATE TABLE t_permission (
    id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '权限ID',
    name        VARCHAR(64)  NOT NULL                COMMENT '权限名称',
    code        VARCHAR(128) NOT NULL                COMMENT '权限编码（如 user:info:read）',
    url         VARCHAR(256) DEFAULT NULL            COMMENT '接口路径',
    parent_id   BIGINT       DEFAULT 0               COMMENT '父权限ID（0=顶级）',
    type        TINYINT      DEFAULT 1               COMMENT '类型（1=菜单 2=按钮 3=接口）',
    create_time DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='权限表';

-- ----------------------------
-- 4. 用户-角色关联表
-- ----------------------------
DROP TABLE IF EXISTS t_user_role;
CREATE TABLE t_user_role (
    id      BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    user_id BIGINT NOT NULL                COMMENT '用户ID',
    role_id BIGINT NOT NULL                COMMENT '角色ID',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_role (user_id, role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- ----------------------------
-- 5. 角色-权限关联表
-- ----------------------------
DROP TABLE IF EXISTS t_role_permission;
CREATE TABLE t_role_permission (
    id            BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    role_id       BIGINT NOT NULL                COMMENT '角色ID',
    permission_id BIGINT NOT NULL                COMMENT '权限ID',
    PRIMARY KEY (id),
    UNIQUE KEY uk_role_permission (role_id, permission_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色权限关联表';

-- =============================================================
-- 测试数据
-- =============================================================

-- 测试用户（密码 123456 的 BCrypt 密文）
INSERT INTO t_user (id, username, phone, password) VALUES
(1, '测试用户', '13800138000', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5Eh');

-- 角色
INSERT INTO t_role (id, name, code, description) VALUES
(1, '超级管理员', 'admin', '系统超级管理员，拥有所有权限'),
(2, '普通用户',   'user',  '普通注册用户');

-- 权限（接口级别）
INSERT INTO t_permission (id, name, code, url, parent_id, type) VALUES
(1, '用户信息',    'user:info:read',  '/user/info',  0, 3),
(2, '发送验证码',  'auth:code:send',  '/user/auth/sendCode', 0, 3),
(3, '用户登录',    'auth:login',      '/user/auth/login',    0, 3);

-- 为测试用户分配 admin 角色
INSERT INTO t_user_role (user_id, role_id) VALUES (1, 1);

-- 为 admin 角色分配所有权限
INSERT INTO t_role_permission (role_id, permission_id) VALUES
(1, 1), (1, 2), (1, 3);

-- 为 user 角色分配基础权限
INSERT INTO t_role_permission (role_id, permission_id) VALUES
(2, 1), (2, 2), (2, 3);

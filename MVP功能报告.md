# XHS Cloud MVP 功能报告

> 生成时间：2026-06-24 | 版本：v1.0.0-SNAPSHOT

---

## 一、项目概述

**XHS Cloud** 是一个"仿小红书"微服务全栈项目，基于 Spring Cloud Alibaba 微服务架构，实现手机号验证码登录、笔记发布、首页瀑布流 Feed、高并发点赞等核心社交功能。

### 技术栈

| 层次 | 技术选型 | 版本 |
|------|----------|------|
| 后端框架 | Spring Boot + Spring Cloud Alibaba | 3.0.2 / 2022.0.0 |
| 微服务治理 | Nacos（注册中心 + 配置中心） | 2.x |
| API 网关 | Spring Cloud Gateway（Reactor 响应式） | 2022.0.0 |
| 认证鉴权 | Sa-Token（RBAC 分布式会话） | 1.37.0 |
| ORM | MyBatis-Plus | 3.5.3.1 |
| 数据库 | MySQL 8.0 | — |
| 缓存 | Redis 7.0 | — |
| 服务调用 | OpenFeign + Spring Cloud LoadBalancer | — |
| 前端 | Vue 3 + TypeScript + Vite | — |
| UI 组件 | Vant 4（移动端） | — |
| 基础设施 | Docker Compose | — |

---

## 二、项目结构

```
platform/
├── xhs-env/                          # 基础设施（Docker Compose）
│   ├── docker-compose.yml            # MySQL + Redis + Nacos 一键编排
│   ├── mysql/conf/my.cnf             # utf8mb4 字符集配置
│   └── README.md
│
├── xhs-cloud/                        # 微服务父工程
│   ├── pom.xml                       # Maven 父 POM（版本统一管理）
│   ├── db/rbac.sql                   # RBAC 权限模型初始化（5 张表）
│   ├── 验收面板.html                  # 一键验收 HTML 页面
│   │
│   ├── xhs-framework/                # 公共基础模块
│   │   └── src/.../
│   │       ├── Result.java           # 统一返回封装 {code, message, data}
│   │       ├── GlobalExceptionHandler.java
│   │       ├── JacksonConfig.java
│   │       └── dto/UserDTO.java      # 跨服务用户信息 DTO
│   │
│   ├── xhs-gateway/                  # API 网关（8080）
│   │   └── src/.../
│   │       ├── XhsGatewayApplication.java
│   │       ├── SaTokenConfigure.java # 认证过滤器 + X-User-Id 透传
│   │       └── CorsConfig.java
│   │
│   ├── xhs-user/                     # 用户服务（8081）
│   │   └── src/.../
│   │       ├── controller/AuthController.java      # 验证码 + 登录
│   │       ├── controller/UserController.java      # 用户信息（验证透传）
│   │       ├── controller/InternalUserController.java # Feign 内部接口
│   │       ├── entity/User.java
│   │       └── mapper/UserMapper.java
│   │
│   ├── xhs-post/                     # 笔记服务（8082）
│   │   ├── db/init.sql               # t_note + t_note_media
│   │   └── src/.../
│   │       ├── controller/PostController.java      # 发布 + Feed 瀑布流
│   │       ├── controller/OssController.java       # 模拟文件上传
│   │       ├── service/impl/NoteServiceImpl.java    # 核心业务逻辑
│   │       ├── feign/UserFeignClient.java           # 跨服务调用用户信息
│   │       ├── dto/PublishDTO.java
│   │       └── vo/FeedVO.java
│   │
│   ├── xhs-interaction/              # 互动服务（8083）
│   │   ├── db/init.sql               # t_like_record
│   │   └── src/.../
│   │       ├── controller/InteractionController.java # 点赞接口
│   │       ├── service/LikeService.java             # Redis 去重 + 计数
│   │       └── service/AsyncLikeDbService.java      # 异步落库
│   │
│   └── xhs-frontend/                 # Vue 3 前端（:3000）
│       ├── vite.config.ts            # /api → Gateway :8080 代理
│       └── src/
│           ├── App.vue
│           ├── router/index.ts       # 路由 + 鉴权守卫
│           ├── stores/auth.ts        # Pinia Token 持久化
│           ├── utils/request.ts      # Axios 拦截器（自动携带 Token）
│           ├── api/user.ts           # 用户 API 封装
│           ├── api/post.ts           # 笔记 API 封装
│           ├── api/interaction.ts    # 互动 API 封装
│           ├── views/auth/LoginPage.vue    # 登录页
│           ├── views/feed/FeedPage.vue     # 首页瀑布流
│           ├── views/publish/PublishPage.vue # 发布笔记页
│           ├── views/NotFoundPage.vue
│           └── components/feed/FeedCard.vue # 笔记卡片组件
```

---

## 三、MVP 功能清单与完成状态

### 3.1 基础设施 ✅

| 组件 | 端口 | 账号/密码 | 状态 |
|------|------|-----------|------|
| MySQL 8.0 | 3306 | root/root | ✅ |
| Redis 7.0 | 6379 | — / 123456 | ✅ |
| Nacos 2.x | 8848 | nacos/nacos | ✅ |

### 3.2 后端微服务 ✅

| 模块 | 端口 | 核心功能 | 状态 |
|------|------|----------|------|
| xhs-framework | — | 统一返回封装、全局异常处理 | ✅ |
| xhs-gateway | 8080 | API 路由分发、Sa-Token 鉴权、X-User-Id 透传、CORS | ✅ |
| xhs-user | 8081 | 短信验证码发送/校验、登录/Token 签发、用户信息查询、Feign 批量查询 | ✅ |
| xhs-post | 8082 | 笔记发布（图文/视频）、首页瀑布流分页、Feign 聚合作者信息、模拟 OSS 上传 | ✅ |
| xhs-interaction | 8083 | 点赞（Redis Set 去重 + Counter 计数）、异步落库 | ✅ |

### 3.3 前端页面 ✅

| 页面 | 路由 | 功能 | 状态 |
|------|------|------|------|
| 登录页 | `/login` | 手机号 + 验证码登录、60s 倒计时 | ✅ |
| 首页瀑布流 | `/` | 双列瀑布流、骨架屏加载、下拉加载更多、点赞 | ✅ |
| 发布笔记 | `/publish` | 图片上传、标题/正文填写、图文/视频类型选择 | ✅ |
| 404 | `*` | 页面不存在提示 | ✅ |

### 3.4 数据库 ✅

| 数据库 | 核心表 | 状态 |
|--------|--------|------|
| xhs_cloud | t_user, t_role, t_permission, t_user_role, t_role_permission | ✅ |
| xhs_post_db | t_note, t_note_media | ✅ |
| xhs_interaction_db | t_like_record | ✅ |

---

## 四、核心链路验证

### 完整鉴权流程

```
用户端             Gateway(:8080)        User Service(:8081)
  │                    │                      │
  │─ POST /sendCode ──▶│──────────────────────▶│ 生成6位验证码
  │                    │                      │ 存入 Redis（5分钟过期）
  │◀──── 200 ─────────│◀─────────────────────│
  │                    │                      │
  │─ POST /login ─────▶│──────────────────────▶│ 校验 Redis 验证码
  │                    │                      │ Sa-Token 登录
  │◀── Token ─────────│◀─────────────────────│ 返回 tokenValue
  │                    │                      │
  │─ GET /user/info ──▶│ SaReactorFilter       │
  │  Authorization     │ ├─ 校验 Token         │
  │                    │ ├─ 从 Token 解析 userId│
  │                    │ └─ 写入 X-User-Id ───▶│ 读取 X-User-Id
  │◀── 200 ───────────│◀─────────────────────│ 返回用户信息
  │                    │                      │
  │─ GET /user/info ──▶│ 未登录 ──▶ 401       │
```

### 验收结果

| 步骤 | 接口 | 预期 | 实际 | 结果 |
|------|------|------|------|------|
| 1. 发送验证码 | `POST /user/auth/sendCode` | 200 | `{"code":200}` | ✅ |
| 2. 登录 | `POST /user/auth/login` | 200 + Token | `{"code":200,"data":{"tokenValue":"..."}}` | ✅ |
| 3. 无Token访问 | `GET /user/info` | 401 拦截 | `{"code":401}` | ✅ |
| 4. 带Token访问 | `GET /user/info` + Token | 200 + fromGateway | `{"code":200,"data":{"fromGateway":true}}` | ✅ |

---

## 五、架构设计要点

### 5.1 网关鉴权 + ID 透传

- **SaReactorFilter** 拦截所有请求，放行 `/user/auth/login` 和 `/user/auth/sendCode`
- 内部接口 `/user/internal/**` 阻止外部直接访问（返回 403）
- 鉴权通过后，`WebFilter` 将登录用户 ID 写入 `X-User-Id` Header 透传给下游
- 下游服务通过 `@RequestHeader("X-User-Id")` 即可获取当前用户，无需重复解析 Token

### 5.2 高并发点赞设计

```
用户请求 ──▶ LikeService.likeNote()
              ├─ Redis Set.sadd(noteId, userId)  ← 去重（O(1)）
              ├─ Redis String.incr(countKey)      ← 原子计数
              └─ @Async → AsyncLikeDbService      ← 异步落库不阻塞
```

- **Redis Set** 保证同一用户对同一笔记只能点赞一次
- **Redis Counter** 原子增量操作，支持高并发
- **@Async 异步落库**，点赞响应时间 = Redis 操作耗时（毫秒级）
- 数据库 `t_like_record` 的 `(note_id, user_id)` 联合唯一索引作为最终兜底

### 5.3 Feed 瀑布流聚合

```
FEED 请求 ──▶ NoteService.feedPage()
               ├─ 1. 分页查询 t_note（按时间倒序）
               ├─ 2. 提取去重后的作者 ID 列表
               ├─ 3. Feign 批量调用 xhs-user → findByIds()
               ├─ 4. 批量查询每个笔记的首张封面图
               └─ 5. 组装 FeedVO（笔记 + 作者昵称/头像 + 封面图）
```

- Feign 调用有 `try-catch` 容错，用户服务不可用时降级显示"未知用户"
- 批量查询减少网络往返次数

### 5.4 RBAC 权限模型

```
t_user ──< t_user_role >── t_role ──< t_role_permission >── t_permission
```

- 五张标准 RBAC 表，支持用户 → 角色 → 权限的灵活配置
- 预置 `admin` 和 `user` 两种角色
- 权限细化到接口级别（`user:info:read`、`auth:code:send`、`auth:login`）

---

## 六、待完善项（超出 MVP 范围）

| 功能 | 优先级 | 说明 |
|------|--------|------|
| 用户自动注册 | 高 | `resolveUserId()` 当前为占位实现（phone.hashCode），需改为数据库查询 + 自动注册 |
| 真实 OSS 对接 | 高 | `OssController` 当前返回 dummyimage 占位图 |
| 笔记详情页 | 中 | 前端缺少 `/note/:id` 单品详情路由 |
| 用户个人主页 | 中 | 头像、昵称、发布列表 |
| 评论功能 | 中 | xhs-interaction 仅有点赞，无评论/回复 |
| 收藏功能 | 中 | 可复用点赞的 Redis + 异步落库模式 |
| 搜索功能 | 低 | 笔记标题/内容全文检索 |
| 关注/粉丝 | 低 | 社交关系链 |
| 消息通知 | 低 | 点赞/评论/关注触发站内通知 |

---

## 七、运行环境

### 启动命令

```bash
# 1. 基础设施（xhs-env 目录下）
docker compose up -d

# 2. 数据库初始化（xhs-cloud 目录下）
docker exec -i xhs-mysql mysql -uroot -proot < db/rbac.sql
docker exec -i xhs-mysql mysql -uroot -proot < xhs-post/db/init.sql
docker exec -i xhs-mysql mysql -uroot -proot < xhs-interaction/db/init.sql

# 3. 后端编译启动
mvn clean package -DskipTests
# 按顺序启动：
#   xhs-user (:8081) → xhs-post (:8082) → xhs-interaction (:8083) → xhs-gateway (:8080)

# 4. 前端启动（xhs-frontend 目录下）
npm install
npx vite --host
```

### 服务端口总览

| 服务 | 端口 | 访问地址 |
|------|------|----------|
| 前端 DevServer | 3000 | http://localhost:3000 |
| API Gateway | 8080 | http://localhost:8080 |
| xhs-user | 8081 | —（内部） |
| xhs-post | 8082 | —（内部） |
| xhs-interaction | 8083 | —（内部） |
| Nacos 控制台 | 8848 | http://localhost:8848/nacos |
| MySQL | 3306 | — |
| Redis | 6379 | — |

### 测试账号

| 角色 | 手机号 | 说明 |
|------|--------|------|
| 测试用户 | 13800138000 | 每次登录获取新验证码（控制台可见） |
| Nacos 管理员 | — | nacos / nacos |

---

## 八、总结

**MVP 已完整跑通**，覆盖了社交应用的三个核心闭环：

1. **用户闭环**：手机号验证码 → 登录 → Token 签发 → 鉴权拦截 → ID 透传
2. **内容闭环**：图片上传 → 笔记发布 → Feed 瀑布流 → 作者信息聚合
3. **互动闭环**：点赞去重 → 原子计数 → 异步持久化

架构层面，网关层统一鉴权 + Header 透传的设计使得下游服务无需重复解析 Token，职责清晰；互动服务采用 Redis 先行 + 异步落库的模式，具备支撑高并发点赞的能力。项目具备在此基础上继续扩展评论、关注、搜索等功能的基础。

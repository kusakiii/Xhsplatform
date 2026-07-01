# 小红书项目 - 第一阶段基础设施

本目录包含"仿小红书"项目的开发环境基础设施，基于 Docker Compose 一键部署 MySQL 8.0、Redis 7.0 和 Nacos 2.x。

## 目录结构

```
xhs-env/
├── docker-compose.yml      # 容器编排文件
├── README.md               # 本说明文件
├── mysql/
│   ├── conf/my.cnf         # MySQL 配置文件 (utf8mb4)
│   └── data/               # MySQL 数据持久化目录
└── redis/
    ├── conf/               # Redis 配置目录（预留）
    └── data/               # Redis 数据持久化目录
```

## 启动环境

在 `xhs-env` 目录下执行：

```bash
# 后台启动所有服务
docker-compose up -d

# 查看运行状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止所有服务
docker-compose down
```

## 服务信息

| 服务 | 端口 | 账号 | 密码 |
|------|------|------|------|
| MySQL 8.0 | 3306 | root | root |
| Redis 7.0 | 6379 | - | 123456 |
| Nacos 2.x | 8848, 9848, 9849 | nacos | nacos |

## 访问 Nacos 控制台

1. 确保容器已启动：`docker-compose up -d`
2. 打开浏览器访问：**http://localhost:8848/nacos**
3. 使用默认账号密码登录：
   - **账号：** `nacos`
   - **密码：** `nacos`

## 注意事项

- Nacos 已设置 `JVM_XMS=256m` / `JVM_XMX=256m`，适合 2vCPU/2GiB 轻量节点运行，避免 OOM。
- MySQL 使用 utf8mb4 字符集，支持 emoji 等 4 字节 Unicode 字符。
- 所有数据均持久化到本地目录，容器删除后数据不会丢失。

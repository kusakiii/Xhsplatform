package com.xhs.gateway;

import cn.dev33.satoken.context.SaHolder;
import cn.dev33.satoken.exception.NotLoginException;
import cn.dev33.satoken.reactor.filter.SaReactorFilter;
import cn.dev33.satoken.router.SaRouter;
import cn.dev33.satoken.stp.StpUtil;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

/**
 * Sa-Token 网关鉴权配置
 * <p>
 * 核心职责：
 * 1. 注册全局 SaReactorFilter，拦截所有请求进行登录校验
 * 2. 鉴权通过后将用户 ID 通过 X-User-Id Header 透传给下游服务
 * 3. 捕获 NotLoginException 并按统一 Result 格式返回 JSON
 */
@Configuration
public class SaTokenConfigure {

    /**
     * 注册 Sa-Token 全局过滤器（Reactor 模式）
     */
    @Bean
    public SaReactorFilter saReactorFilter() {
        return new SaReactorFilter()
                // ---------- 拦截规则 ----------
                .addInclude("/**")

                // ---------- 放行规则 ----------
                .addExclude(
                        "/favicon.ico",
                        "/user/auth/login",
                        "/user/auth/sendCode"
                )

                // ---------- 鉴权逻辑 ----------
                .setAuth(obj -> {
                    // 禁止外部访问内部微服务接口（内部服务通过 Feign 直连，不经过网关）
                    SaRouter.match("/user/internal/**", r -> {
                        throw new RuntimeException("内部接口禁止外部访问");
                    });

                    SaRouter
                            .match("/**")
                            .notMatch("/user/auth/**")
                            .notMatch("/user/internal/**")
                            .notMatchMethod("OPTIONS")  // OPTIONS 预检请求直接放行
                            .check(r -> StpUtil.checkLogin());
                })

                // ---------- 异常处理 ----------
                // 直接返回 JSON 字符串（Sa-Token 的 Map 序列化输出 = 分隔符，非标准 JSON）
                // 注意：必须手动追加 CORS 头，因为错误响应不经过 CorsFilter
                .setError(e -> {
                    SaHolder.getResponse().addHeader("Access-Control-Allow-Origin", "*");
                    SaHolder.getResponse().addHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
                    SaHolder.getResponse().addHeader("Access-Control-Allow-Headers", "*");

                    // 内部接口保护：403
                    if (e instanceof RuntimeException && e.getMessage() != null
                            && e.getMessage().contains("内部接口")) {
                        SaHolder.getResponse().setStatus(403);
                        return "{\"code\":403,\"message\":\"内部接口禁止外部访问\",\"data\":null}";
                    }

                    if (e instanceof NotLoginException) {
                        SaHolder.getResponse().setStatus(401);
                        return "{\"code\":401,\"message\":\"未登录，请先登录\",\"data\":null}";
                    }
                    SaHolder.getResponse().setStatus(500);
                    return "{\"code\":500,\"message\":\"服务器内部错误\",\"data\":null}";
                });
    }

    /**
     * 用户 ID 透传过滤器
     * <p>
     * 在 SaReactorFilter 鉴权通过后执行，将当前登录用户 ID
     * 写入 X-User-Id Header 中透传给下游微服务。
     * <p>
     * HIGHEST_PRECEDENCE + 100 确保在 SaReactorFilter 之后执行。
     */
    @Bean
    @Order(100)
    public WebFilter userIdTransmitFilter() {
        return new WebFilter() {
            @Override
            public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
                // 检查当前请求是否已通过登录校验
                Object loginId = StpUtil.getLoginIdDefaultNull();
                if (loginId != null) {
                    String userId = loginId.toString();
                    ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                            .header("X-User-Id", userId)
                            .build();
                    exchange = exchange.mutate().request(mutatedRequest).build();
                }
                return chain.filter(exchange);
            }
        };
    }

}

package com.xhs.user.controller;

import com.xhs.framework.Result;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * 用户控制器 —— 用户信息查询
 * <p>
 * 该接口验证网关 Sa-Token 鉴权后 X-User-Id 的透传是否成功。
 */
@Slf4j
@RestController
@RequestMapping("/info")
public class UserController {

    /**
     * 获取当前用户信息
     * <p>
     * 从网关透传的 X-User-Id Header 中读取用户 ID，
     * 并返回包含该 ID 的欢迎信息。
     */
    @GetMapping
    public Result<Map<String, Object>> info(HttpServletRequest request) {
        // 从 Header 中读取网关透传的用户 ID
        String userId = request.getHeader("X-User-Id");

        log.info("接收到网关透传的 X-User-Id: {}", userId);

        Map<String, Object> data = new HashMap<>();
        data.put("userId", userId);
        data.put("welcome", "欢迎你，用户 " + (userId != null ? userId : "未知"));
        data.put("fromGateway", userId != null && !userId.isEmpty());

        return Result.success(data);
    }
}

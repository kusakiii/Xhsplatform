package com.xhs.user.controller;

import cn.dev33.satoken.stp.StpUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xhs.framework.Result;
import com.xhs.user.entity.User;
import com.xhs.user.mapper.UserMapper;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.TimeUnit;

/**
 * 认证控制器 —— 登录 / 验证码
 */
@Slf4j
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Validated
public class AuthController {

    private final StringRedisTemplate stringRedisTemplate;
    private final UserMapper userMapper;

    private static final String SMS_CODE_PREFIX = "sms:code:";
    private static final long SMS_CODE_TIMEOUT = 5; // 分钟

    /**
     * 发送短信验证码
     */
    @PostMapping("/sendCode")
    public Result<String> sendCode(@RequestParam @NotBlank(message = "手机号不能为空") String phone) {
        String code = String.format("%06d", new Random().nextInt(1000000));

        log.info("========================================");
        log.info("  手机号: {}  验证码: {}", phone, code);
        log.info("========================================");

        stringRedisTemplate.opsForValue().set(
                SMS_CODE_PREFIX + phone,
                code,
                SMS_CODE_TIMEOUT,
                TimeUnit.MINUTES
        );

        return Result.success("验证码已发送（有效期 " + SMS_CODE_TIMEOUT + " 分钟）");
    }

    /**
     * 手机号 + 验证码登录
     * <p>
     * 校验验证码 → 查询或自动注册用户 → 使用真实 DB id 登录
     */
    @PostMapping("/login")
    public Result<Map<String, Object>> login(
            @RequestParam @NotBlank(message = "手机号不能为空") String phone,
            @RequestParam @NotBlank(message = "验证码不能为空") String code) {

        // 1. 校验验证码
        String cachedCode = stringRedisTemplate.opsForValue().get(SMS_CODE_PREFIX + phone);
        if (cachedCode == null) {
            return Result.fail(400, "验证码已过期，请重新获取");
        }
        if (!cachedCode.equals(code)) {
            return Result.fail(400, "验证码错误");
        }

        // 2. 验证通过，删除 Redis 中的验证码（一次性使用）
        stringRedisTemplate.delete(SMS_CODE_PREFIX + phone);

        // 3. 查询 t_user 表，不存在则自动注册
        User user = userMapper.selectOne(
                new LambdaQueryWrapper<User>()
                        .eq(User::getPhone, phone)
                        .eq(User::getDeleted, 0)
        );
        if (user == null) {
            user = new User();
            user.setUsername("小红书用户" + phone.substring(7));
            user.setPhone(phone);
            user.setPassword("");
            user.setStatus(1);
            user.setCreateTime(LocalDateTime.now());
            user.setUpdateTime(LocalDateTime.now());
            user.setDeleted(0);
            userMapper.insert(user);
            log.info("新用户自动注册: phone={}, userId={}", phone, user.getId());
        }

        // 4. 使用真实数据库主键 ID 登录
        StpUtil.login(user.getId());

        // 5. 返回 Token 信息
        Map<String, Object> tokenInfo = new HashMap<>();
        tokenInfo.put("tokenName", StpUtil.getTokenName());
        tokenInfo.put("tokenValue", StpUtil.getTokenValue());
        tokenInfo.put("loginId", user.getId());

        log.info("用户登录成功: phone={}, userId={}", phone, user.getId());
        return Result.success("登录成功", tokenInfo);
    }
}

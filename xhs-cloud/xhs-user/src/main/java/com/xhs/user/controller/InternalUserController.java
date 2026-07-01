package com.xhs.user.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xhs.framework.Result;
import com.xhs.framework.dto.UserDTO;
import com.xhs.user.entity.User;
import com.xhs.user.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 内部用户接口（供其他微服务通过 OpenFeign 调用）
 * <p>
 * 路径含 /internal/，网关层拦截禁止外部直接访问。
 */
@Slf4j
@RestController
@RequestMapping("/user/internal")
@RequiredArgsConstructor
public class InternalUserController {

    private final UserMapper userMapper;

    /**
     * 根据用户 ID 列表批量查询用户基本信息
     *
     * @param userIds 用户 ID 列表
     * @return 用户 DTO 列表（id、nickname、avatar）
     */
    @PostMapping("/findByIds")
    public Result<List<UserDTO>> findByIds(@RequestBody List<Long> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return Result.success(Collections.emptyList());
        }

        log.info("批量查询用户信息: userIds={}", userIds);

        List<User> users = userMapper.selectList(
                new LambdaQueryWrapper<User>()
                        .in(User::getId, userIds)
                        .eq(User::getDeleted, 0)
                        .select(User::getId, User::getUsername, User::getAvatar)
        );

        List<UserDTO> dtoList = users.stream()
                .map(u -> new UserDTO(u.getId(), u.getUsername(), u.getAvatar()))
                .collect(Collectors.toList());

        return Result.success(dtoList);
    }
}

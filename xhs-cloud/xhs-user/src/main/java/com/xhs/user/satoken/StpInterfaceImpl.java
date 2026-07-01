package com.xhs.user.satoken;

import cn.dev33.satoken.stp.StpInterface;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xhs.user.entity.Permission;
import com.xhs.user.entity.Role;
import com.xhs.user.entity.UserRole;
import com.xhs.user.mapper.PermissionMapper;
import com.xhs.user.mapper.RoleMapper;
import com.xhs.user.mapper.UserRoleMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Sa-Token RBAC 权限加载实现
 * <p>
 * 实现 {@link StpInterface}，从数据库查询当前登录用户的角色和权限列表。
 * 网关或其他服务调用 {@code StpUtil.checkPermission("xxx")} 时，
 * Sa-Token 会回调本实现获取权限集合进行比对。
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class StpInterfaceImpl implements StpInterface {

    private final UserRoleMapper userRoleMapper;
    private final RoleMapper roleMapper;
    private final PermissionMapper permissionMapper;

    /**
     * 获取当前用户的权限码列表
     * <p>
     * 查询路径：t_user_role → t_role_permission → t_permission
     */
    @Override
    public List<String> getPermissionList(Object loginId, String loginType) {
        Long userId = Long.valueOf(loginId.toString());

        // 1. 查询用户拥有的角色 ID 列表
        List<Long> roleIds = userRoleMapper.selectList(
                new LambdaQueryWrapper<UserRole>()
                        .eq(UserRole::getUserId, userId)
        ).stream().map(UserRole::getRoleId).collect(Collectors.toList());

        if (roleIds.isEmpty()) {
            return Collections.emptyList();
        }

        // 2. 根据角色 ID 查询权限码
        List<String> permissions = permissionMapper.findByRoleIds(roleIds);
        log.debug("用户 {} 权限列表: {}", userId, permissions);
        return permissions;
    }

    /**
     * 获取当前用户的角色编码列表
     * <p>
     * 查询路径：t_user_role → t_role
     */
    @Override
    public List<String> getRoleList(Object loginId, String loginType) {
        Long userId = Long.valueOf(loginId.toString());

        // 1. 查询用户拥有的角色 ID 列表
        List<Long> roleIds = userRoleMapper.selectList(
                new LambdaQueryWrapper<UserRole>()
                        .eq(UserRole::getUserId, userId)
        ).stream().map(UserRole::getRoleId).collect(Collectors.toList());

        if (roleIds.isEmpty()) {
            return Collections.emptyList();
        }

        // 2. 根据角色 ID 列表查询角色编码
        List<String> roles = roleMapper.selectList(
                new LambdaQueryWrapper<Role>()
                        .in(Role::getId, roleIds)
        ).stream().map(Role::getCode).collect(Collectors.toList());

        log.debug("用户 {} 角色列表: {}", userId, roles);
        return roles;
    }
}

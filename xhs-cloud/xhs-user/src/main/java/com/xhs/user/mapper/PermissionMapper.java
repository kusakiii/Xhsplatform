package com.xhs.user.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.xhs.user.entity.Permission;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 权限 Mapper
 */
@Mapper
public interface PermissionMapper extends BaseMapper<Permission> {

    /**
     * 根据角色 ID 列表查询权限码
     */
    @Select("<script>"
            + "SELECT DISTINCT p.code FROM t_permission p "
            + "JOIN t_role_permission rp ON p.id = rp.permission_id "
            + "WHERE rp.role_id IN "
            + "<foreach collection='roleIds' item='id' open='(' separator=',' close=')'>#{id}</foreach>"
            + "</script>")
    List<String> findByRoleIds(List<Long> roleIds);
}

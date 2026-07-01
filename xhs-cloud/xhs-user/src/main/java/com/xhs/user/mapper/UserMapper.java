package com.xhs.user.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.xhs.user.entity.User;
import org.apache.ibatis.annotations.Mapper;

/**
 * 用户 Mapper 接口
 */
@Mapper
public interface UserMapper extends BaseMapper<User> {
}

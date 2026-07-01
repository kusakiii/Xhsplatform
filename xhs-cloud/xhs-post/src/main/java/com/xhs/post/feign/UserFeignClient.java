package com.xhs.post.feign;

import com.xhs.framework.Result;
import com.xhs.framework.dto.UserDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

/**
 * User 服务 Feign 客户端
 * <p>
 * 通过 Nacos 服务发现，直接调用 xhs-user 的内部接口。
 */
@FeignClient(name = "xhs-user")
public interface UserFeignClient {

    /**
     * 批量查询用户信息
     *
     * @param userIds 用户 ID 列表
     * @return 用户 DTO 列表
     */
    @PostMapping("/user/internal/findByIds")
    Result<List<UserDTO>> findByIds(@RequestBody List<Long> userIds);
}

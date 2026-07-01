package com.xhs.framework.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 用户基础信息 DTO（跨服务共享）
 * <p>
 * xhs-user 提供，xhs-post 通过 OpenFeign 消费。
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {

    private Long id;
    private String nickname;
    private String avatar;
}

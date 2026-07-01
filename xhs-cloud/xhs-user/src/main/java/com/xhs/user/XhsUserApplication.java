package com.xhs.user;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * XHS Cloud 用户模块启动类
 */
@SpringBootApplication(scanBasePackages = {"com.xhs"})
@EnableDiscoveryClient
@MapperScan("com.xhs.user.mapper")
public class XhsUserApplication {

    public static void main(String[] args) {
        SpringApplication.run(XhsUserApplication.class, args);
    }
}

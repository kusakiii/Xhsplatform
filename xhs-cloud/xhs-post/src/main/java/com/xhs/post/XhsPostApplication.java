package com.xhs.post;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

/**
 * XHS Cloud 笔记服务启动类
 */
@SpringBootApplication(scanBasePackages = {"com.xhs"})
@EnableDiscoveryClient
@EnableFeignClients
@MapperScan("com.xhs.post.mapper")
public class XhsPostApplication {

    public static void main(String[] args) {
        SpringApplication.run(XhsPostApplication.class, args);
    }
}

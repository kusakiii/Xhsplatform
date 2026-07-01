package com.xhs.interaction;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * XHS Cloud 互动服务启动类
 * <p>
 * @EnableAsync 开启异步任务，点赞落库不阻塞主流程。
 */
@SpringBootApplication(scanBasePackages = {"com.xhs"})
@EnableDiscoveryClient
@EnableAsync
@MapperScan("com.xhs.interaction.mapper")
public class XhsInteractionApplication {

    public static void main(String[] args) {
        SpringApplication.run(XhsInteractionApplication.class, args);
    }
}

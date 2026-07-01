package com.xhs.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * XHS Cloud 网关模块启动类
 */
@SpringBootApplication(scanBasePackages = {"com.xhs"})
@EnableDiscoveryClient
public class XhsGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(XhsGatewayApplication.class, args);
    }
}

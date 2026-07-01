package com.xhs.post.controller;

import com.xhs.framework.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

/**
 * 伪 OSS 文件上传控制器
 * <p>
 * 当前阶段模拟文件上传，不真正对接阿里云 OSS。
 */
@Slf4j
@RestController
@RequestMapping("/oss")
public class OssController {

    /** 模拟图片 URL 前缀 */
    private static final String MOCK_URL_PREFIX = "https://dummyimage.com/600x400/000/fff&text=";

    /**
     * 模拟文件上传
     *
     * @param file 上传的文件
     * @return 模拟的图片 URL
     */
    @PostMapping("/upload")
    public Result<Map<String, Object>> upload(@RequestParam("file") MultipartFile file) {

        String originalFilename = file.getOriginalFilename();
        long fileSize = file.getSize();

        log.info("========================================");
        log.info("  模拟文件上传成功");
        log.info("  文件名: {}", originalFilename);
        log.info("  文件大小: {} bytes ({} KB)", fileSize, String.format("%.1f", fileSize / 1024.0));
        log.info("========================================");

        // 生成模拟 URL
        String mockUrl = MOCK_URL_PREFIX + "xhs-mock-image";

        Map<String, Object> data = new HashMap<>();
        data.put("url", mockUrl);
        data.put("fileName", originalFilename);
        data.put("size", fileSize);

        return Result.success("上传成功", data);
    }
}

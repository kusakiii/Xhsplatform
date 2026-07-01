package com.xhs.framework;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.stream.Collectors;

/**
 * 全局异常拦截器
 * <p>
 * 统一处理 Controller 层抛出的异常，确保 API 返回格式一致。
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 精准拦截 DTO 参数校验失败的异常
     * <p>
     * 当使用 @Valid / @Validated 注解校验请求体 DTO 时，
     * 校验失败会抛出 MethodArgumentNotValidException，
     * 此处提取每个字段的校验失败信息并统一返回。
     */
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Result<Void> handleMethodArgumentNotValid(MethodArgumentNotValidException ex) {
        BindingResult bindingResult = ex.getBindingResult();

        // 提取所有字段校验失败的错误信息，拼接为可读字符串
        String errorMessage = bindingResult.getFieldErrors().stream()
                .map(fieldError -> fieldError.getField() + ": " + fieldError.getDefaultMessage())
                .collect(Collectors.joining("; "));

        log.warn("参数校验失败: {}", errorMessage);
        return Result.fail(400, errorMessage);
    }

    /**
     * 兜底异常处理：捕获所有未被上述处理器拦截的异常
     */
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    @ExceptionHandler(Exception.class)
    public Result<Void> handleException(Exception ex) {
        log.error("系统异常: ", ex);
        return Result.fail(500, "服务器内部错误: " + ex.getMessage());
    }
}

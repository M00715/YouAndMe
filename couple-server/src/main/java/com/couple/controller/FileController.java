package com.couple.controller;

import com.couple.service.FileService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

/** 文件访问：公开（无需登录），支持 Range 请求 */
@RestController
public class FileController {

    private final FileService fileService;

    public FileController(FileService fileService) {
        this.fileService = fileService;
    }

    @GetMapping("/files/{md5}")
    public void serve(@PathVariable String md5, HttpServletRequest request, HttpServletResponse response)
            throws IOException {
        fileService.stream(md5, request, response);
    }
}

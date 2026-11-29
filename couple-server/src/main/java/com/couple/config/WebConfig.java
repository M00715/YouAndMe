package com.couple.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

/** 存储根目录：启动时确保存在，统一作为 Bean 供各 Service 使用 */
@Configuration
public class WebConfig {

    @Bean
    public Path storageRoot(AppProperties props) throws IOException {
        Path root = Path.of(props.getStorage().getDir()).normalize().toAbsolutePath();
        Files.createDirectories(root);
        return root;
    }
}

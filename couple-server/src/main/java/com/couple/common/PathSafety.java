package com.couple.common;

import java.nio.file.Path;

/**
 * 存储路径安全工具：防目录穿越（../）、防绝对路径注入。
 * 所有"用户可控字符串参与拼路径"的地方必须经过这里。
 */
public final class PathSafety {

    private PathSafety() {
    }

    public static Path resolve(Path base, String... parts) {
        Path current = base;
        for (String part : parts) {
            if (part == null || part.isBlank()) {
                throw new IllegalArgumentException("路径段为空");
            }
            if (part.contains("..") || part.contains("/") || part.contains("\\")) {
                throw new IllegalArgumentException("非法路径段: " + part);
            }
            current = current.resolve(part);
        }
        Path baseAbs = base.normalize().toAbsolutePath();
        Path resolved = current.normalize().toAbsolutePath();
        if (!resolved.startsWith(baseAbs)) {
            throw new IllegalArgumentException("路径越界");
        }
        return resolved;
    }
}

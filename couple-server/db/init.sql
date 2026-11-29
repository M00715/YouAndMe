-- ============================================================
-- couple_db 建表脚本（本脚本由 AI 维护，数据库实例由用户自建）
-- 执行方式：mysql -u root -p < init.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS couple_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE couple_db;

-- 用户表（固定两个情侣账号，注册接口不开放，账号由本脚本种子写入）
CREATE TABLE IF NOT EXISTS users (
  id            BIGINT       NOT NULL AUTO_INCREMENT,
  username      VARCHAR(50)  NOT NULL,
  password_hash VARCHAR(100) NOT NULL COMMENT 'BCrypt 哈希，禁止存明文',
  display_name  VARCHAR(50)  NULL,
  avatar_url    VARCHAR(255) NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'USER',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_username (username)
) ENGINE=InnoDB COMMENT='用户表';

-- 刷新令牌表（双 Token 机制：refreshToken 落库可吊销，只存哈希不存明文）
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         BIGINT      NOT NULL AUTO_INCREMENT,
  user_id    BIGINT      NOT NULL,
  token_hash CHAR(64)    NOT NULL COMMENT 'SHA-256(refreshToken)',
  expires_at DATETIME    NOT NULL,
  revoked    TINYINT(1)  NOT NULL DEFAULT 0,
  created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_rt_hash (token_hash),
  KEY idx_rt_user (user_id)
) ENGINE=InnoDB COMMENT='刷新令牌表';

-- 文件元数据表（文件本体在磁盘 storage/，按 md5 前缀分桶；md5 唯一用于秒传）
CREATE TABLE IF NOT EXISTS photos (
  id            BIGINT       NOT NULL AUTO_INCREMENT,
  owner_id      BIGINT       NOT NULL,
  md5           CHAR(32)     NOT NULL,
  storage_path  VARCHAR(255) NOT NULL COMMENT '相对 storage/ 根目录的路径',
  original_name VARCHAR(255) NULL,
  mime_type     VARCHAR(100) NULL,
  size          BIGINT       NOT NULL DEFAULT 0,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_photos_md5 (md5),
  KEY idx_photos_owner (owner_id)
) ENGINE=InnoDB COMMENT='文件元数据表';

-- 分片上传会话表（断点续传/秒传的状态载体）
CREATE TABLE IF NOT EXISTS upload_sessions (
  id              VARCHAR(36)  NOT NULL COMMENT 'UUID',
  user_id         BIGINT       NOT NULL,
  md5             CHAR(32)     NOT NULL,
  original_name   VARCHAR(255) NULL,
  total_size      BIGINT       NOT NULL DEFAULT 0,
  total_chunks    INT          NOT NULL DEFAULT 0,
  uploaded_chunks TEXT         NULL COMMENT 'JSON 数组，如 [0,1,2]',
  status          VARCHAR(20)  NOT NULL DEFAULT 'UPLOADING',
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_us_user_md5 (user_id, md5, status),
  KEY idx_us_cleanup (status, updated_at)
) ENGINE=InnoDB COMMENT='分片上传会话表';

-- ============================================================
-- 种子账号（两行，务必替换占位后自行执行）
--
-- password_hash 为 BCrypt 哈希，生成方式二选一：
--   1) 把两个密码发给 AI，由 AI 生成哈希后回填
--   2) 自行用任意 BCrypt 工具生成（强度因子 10）
--
-- 替换 <...> 占位后，取消下面注释执行：
-- INSERT INTO users (username, password_hash, display_name, role) VALUES
-- ('<你的用户名>',  '<BCrypt哈希1>', '<你的显示名>', 'USER'),
-- ('<她的用户名>', '<BCrypt哈希2>', '<她的显示名>', 'USER');
-- ============================================================

-- ============================================================
-- 种子账号数据（执行一次即可，重复执行会因 username 唯一键报错=已存在）
-- 执行：& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql" -u root -p -e "source db/seed.sql"
-- 生成时间：2026-11-29，BCrypt 强度 10，已通过 matches 自校验
-- ============================================================
USE couple_db;

INSERT INTO users (username, password_hash, display_name, role) VALUES
('lijiarui',  '$2a$10$0NQ6q6qovq37zBkx.kj5xOrniVjy/zER8XyvxP41FjwSZ3ELFX4gi', 'lijiarui',  'USER'),
('liuzixuan', '$2a$10$ZLEe8xePhNZj9//RvrsXjeeBPZ8pURBXZrfegQNv43ilNmVooqBPG', 'liuzixuan', 'USER');

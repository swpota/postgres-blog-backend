-- 创建 users 表
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    username VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 创建 blogs 表
CREATE TABLE blogs (
    id SERIAL PRIMARY KEY,
    author VARCHAR(255),
    url VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    likes INTEGER DEFAULT 0,
    user_id INTEGER NOT NULL REFERENCES users(id)
);

-- 插入测试用户
INSERT INTO users (name, username, created_at, updated_at) VALUES 
('Dan Abramov', 'dan.abramov@example.com', NOW(), NOW()),
('Laurenz Albe', 'laurenz.albe@example.com', NOW(), NOW());

-- 插入测试博客（关联到用户）
INSERT INTO blogs (author, url, title, likes, user_id) VALUES 
('Dan Abramov', 'https://overreacted.io/on-let-vs-const/', 'On let vs const', 0, 1),
('Laurenz Albe', 'https://www.cybertec-postgresql.com/en/gaps-in-sequences-postgresql/', 'Gaps in sequences in PostgreSQL', 0, 2);

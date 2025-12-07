CREATE TABLE users (
    -- 主键：用户ID，自增
    user_id SERIAL PRIMARY KEY,
    
    -- 用户身份信息
    username VARCHAR(50) NOT NULL UNIQUE,        -- 用户名，唯一
    password_hash VARCHAR(255) NOT NULL,         -- 加密后的密码哈希
    password_salt VARCHAR(50) NOT NULL,          -- 密码盐值
    email VARCHAR(100) UNIQUE,                   -- 邮箱，唯一
    nickname VARCHAR(50),                        -- 昵称
    
    -- 用户状态
    status VARCHAR(20) DEFAULT 'active',         -- 用户状态
    
    -- 时间戳字段
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,  -- 创建时间
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,  -- 更新时间
    last_login_at TIMESTAMP WITH TIME ZONE,                         -- 最后登录时间
    
    -- 检查约束
    CONSTRAINT check_status CHECK (status IN ('active', 'inactive', 'suspended', 'deleted')),
    
    -- 数据完整性约束
    CONSTRAINT chk_username_length CHECK (LENGTH(TRIM(username)) >= 3),
);

CREATE INDEX idx_users_username ON users(username);

-- 创建更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
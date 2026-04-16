-- ============================================
-- 购房金额自动测算系统 - 数据库初始化脚本
-- ============================================

-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 用户表
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    username VARCHAR(50) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    avatar_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    is_admin BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- 计算记录表
CREATE TABLE calculations (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    calculation_type VARCHAR(50) NOT NULL,
    title VARCHAR(200),
    description TEXT,
    
    -- 输入参数
    input_data JSONB NOT NULL,
    
    -- 计算结果
    result_data JSONB NOT NULL,
    
    -- 统计信息
    total_cost DECIMAL(15, 2),
    monthly_payment DECIMAL(15, 2),
    down_payment DECIMAL(15, 2),
    loan_amount DECIMAL(15, 2),
    
    -- 元数据
    is_favorite BOOLEAN DEFAULT FALSE,
    tags TEXT[] DEFAULT '{}',
    shared_token VARCHAR(100) UNIQUE,
    is_public BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引
    INDEX idx_calculations_user_id (user_id),
    INDEX idx_calculations_created_at (created_at),
    INDEX idx_calculations_total_cost (total_cost),
    INDEX idx_calculations_tags (tags)
);

-- 城市政策表
CREATE TABLE city_policies (
    id SERIAL PRIMARY KEY,
    city_code VARCHAR(10) UNIQUE NOT NULL,
    city_name VARCHAR(50) NOT NULL,
    province VARCHAR(50),
    
    -- 政策数据
    policy_data JSONB NOT NULL,
    
    -- 税费政策
    deed_tax_rate_first DECIMAL(5, 3),  -- 首套房契税税率
    deed_tax_rate_second DECIMAL(5, 3), -- 二套房契税税率
    vat_rate DECIMAL(5, 3),             -- 增值税税率
    personal_tax_rate DECIMAL(5, 3),    -- 个人所得税税率
    
    -- 贷款政策
    min_down_payment_rate DECIMAL(5, 3), -- 最低首付比例
    max_loan_years INTEGER,              -- 最长贷款年限
    base_interest_rate DECIMAL(5, 3),    -- 基准利率
    
    -- 元数据
    is_active BOOLEAN DEFAULT TRUE,
    effective_date DATE,
    expiration_date DATE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引
    INDEX idx_city_policies_city_code (city_code),
    INDEX idx_city_policies_province (province)
);

-- 还款计划表
CREATE TABLE repayment_schedules (
    id SERIAL PRIMARY KEY,
    calculation_id INTEGER REFERENCES calculations(id) ON DELETE CASCADE,
    month_number INTEGER NOT NULL,
    payment_date DATE NOT NULL,
    principal DECIMAL(15, 2) NOT NULL,
    interest DECIMAL(15, 2) NOT NULL,
    total_payment DECIMAL(15, 2) NOT NULL,
    remaining_balance DECIMAL(15, 2) NOT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引
    INDEX idx_repayment_schedules_calculation_id (calculation_id),
    INDEX idx_repayment_schedules_payment_date (payment_date),
    UNIQUE (calculation_id, month_number)
);

-- 报告表
CREATE TABLE reports (
    id SERIAL PRIMARY KEY,
    calculation_id INTEGER REFERENCES calculations(id) ON DELETE CASCADE,
    report_type VARCHAR(50) NOT NULL,  -- 'pdf', 'excel', 'html'
    file_path VARCHAR(500),
    file_size BIGINT,
    mime_type VARCHAR(100),
    download_count INTEGER DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引
    INDEX idx_reports_calculation_id (calculation_id),
    INDEX idx_reports_created_at (created_at)
);

-- 用户偏好表
CREATE TABLE user_preferences (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    
    -- 计算偏好
    default_city_code VARCHAR(10),
    default_loan_years INTEGER DEFAULT 30,
    default_repayment_type VARCHAR(20) DEFAULT 'equal_installment',
    default_currency VARCHAR(3) DEFAULT 'CNY',
    
    -- 显示偏好
    theme VARCHAR(20) DEFAULT 'light',
    language VARCHAR(10) DEFAULT 'zh-CN',
    number_format VARCHAR(20) DEFAULT 'standard',
    
    -- 通知偏好
    email_notifications BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引
    INDEX idx_user_preferences_user_id (user_id)
);

-- 审计日志表
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action_type VARCHAR(50) NOT NULL,
    resource_type VARCHAR(50),
    resource_id INTEGER,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引
    INDEX idx_audit_logs_user_id (user_id),
    INDEX idx_audit_logs_created_at (created_at),
    INDEX idx_audit_logs_action_type (action_type)
);

-- ============================================
-- 视图
-- ============================================

-- 用户计算统计视图
CREATE VIEW user_calculation_stats AS
SELECT 
    u.id as user_id,
    u.email,
    u.username,
    COUNT(c.id) as total_calculations,
    COUNT(CASE WHEN c.is_favorite THEN 1 END) as favorite_calculations,
    COUNT(CASE WHEN c.is_public THEN 1 END) as public_calculations,
    MAX(c.created_at) as last_calculation_at,
    AVG(c.total_cost) as avg_total_cost,
    SUM(c.total_cost) as sum_total_cost,
    AVG(c.monthly_payment) as avg_monthly_payment
FROM users u
LEFT JOIN calculations c ON u.id = c.user_id
GROUP BY u.id, u.email, u.username;

-- 城市政策统计视图
CREATE VIEW city_policy_stats AS
SELECT 
    cp.city_code,
    cp.city_name,
    cp.province,
    COUNT(DISTINCT c.id) as calculation_count,
    AVG(c.total_cost) as avg_house_price,
    MIN(c.total_cost) as min_house_price,
    MAX(c.total_cost) as max_house_price,
    AVG(c.down_payment) as avg_down_payment,
    AVG(c.loan_amount) as avg_loan_amount
FROM city_policies cp
LEFT JOIN calculations c ON cp.city_code = (c.input_data->>'cityCode')
GROUP BY cp.city_code, cp.city_name, cp.province;

-- ============================================
-- 函数和触发器
-- ============================================

-- 自动更新updated_at字段的函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为需要自动更新的表创建触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_calculations_updated_at BEFORE UPDATE ON calculations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_city_policies_updated_at BEFORE UPDATE ON city_policies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 生成分享token的函数
CREATE OR REPLACE FUNCTION generate_share_token()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.shared_token IS NULL THEN
        NEW.shared_token = encode(gen_random_bytes(16), 'hex');
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER generate_calculation_share_token BEFORE INSERT ON calculations
    FOR EACH ROW EXECUTE FUNCTION generate_share_token();

-- ============================================
-- 初始数据
-- ============================================

-- 插入默认城市政策
INSERT INTO city_policies (city_code, city_name, province, policy_data, 
                          deed_tax_rate_first, deed_tax_rate_second, vat_rate, personal_tax_rate,
                          min_down_payment_rate, max_loan_years, base_interest_rate,
                          effective_date) VALUES
('bj', '北京', '北京', '{
  "deedTax": {
    "firstHome": {"below90": 0.01, "above90": 0.015},
    "secondHome": 0.03
  },
  "valueAddedTax": {
    "full2": 0,
    "notFull2": 0.056
  },
  "personalIncomeTax": {
    "full5Only": 0,
    "other": 0.01
  },
  "stampDuty": 0,
  "limits": {
    "purchaseLimit": true,
    "loanLimit": true
  }
}', 0.015, 0.03, 0.056, 0.01, 0.35, 25, 4.2, '2024-01-01'),

('sh', '上海', '上海', '{
  "deedTax": {
    "firstHome": {"below90": 0.01, "above90": 0.015},
    "secondHome": 0.03
  },
  "valueAddedTax": {
    "full2": 0,
    "notFull2": 0.056
  },
  "personalIncomeTax": {
    "full5Only": 0,
    "other": 0.01
  },
  "stampDuty": 0,
  "limits": {
    "purchaseLimit": true,
    "loanLimit": true
  }
}', 0.015, 0.03, 0.056, 0.01, 0.35, 30, 4.2, '2024-01-01'),

('sz', '深圳', '广东', '{
  "deedTax": {
    "firstHome": {"below90": 0.01, "above90": 0.015},
    "secondHome": 0.03
  },
  "valueAddedTax": {
    "full2": 0,
    "notFull2": 0.056
  },
  "personalIncomeTax": {
    "full5Only": 0,
    "other": 0.01
  },
  "stampDuty": 0.0005,
  "limits": {
    "purchaseLimit": true,
    "loanLimit": true
  }
}', 0.015, 0.03, 0.056, 0.01, 0.30, 30, 4.2, '2024-01-01'),

('gz', '广州', '广东', '{
  "deedTax": {
    "firstHome": {"below90": 0.01, "above90": 0.015},
    "secondHome": 0.03
  },
  "valueAddedTax": {
    "full2": 0,
    "notFull2": 0.056
  },
  "personalIncomeTax": {
    "full5Only": 0,
    "other": 0.01
  },
  "stampDuty": 0.0005,
  "limits": {
    "purchaseLimit": true,
    "loanLimit": true
  }
}', 0.015, 0.03, 0.056, 0.01, 0.30, 30, 4.2, '2024-01-01'),

('hz', '杭州', '浙江', '{
  "deedTax": {
    "firstHome": {"below90": 0.01, "above90": 0.015},
    "secondHome": 0.03
  },
  "valueAddedTax": {
    "full2": 0,
    "notFull2": 0.056
  },
  "personalIncomeTax": {
    "full5Only": 0,
    "other": 0.01
  },
  "stampDuty": 0.0005,
  "limits": {
    "purchaseLimit": true,
    "loanLimit": false
  }
}', 0.015, 0.03, 0.056, 0.01, 0.30, 30, 4.2, '2024-01-01'),

('cd', '成都', '四川', '{
  "deedTax": {
    "firstHome": {"below90": 0.01, "above90": 0.015},
    "secondHome": 0.03
  },
  "valueAddedTax": {
    "full2": 0,
    "notFull2": 0.056
  },
  "personalIncomeTax": {
    "full5Only": 0,
    "other": 0.01
  },
  "stampDuty": 0.0005,
  "limits": {
    "purchaseLimit": false,
    "loanLimit": false
  }
}', 0.015, 0.03, 0.056, 0.01, 0.20, 30, 4.2, '2024-01-01');

-- 插入测试用户（密码：Test123!）
INSERT INTO users (email, phone, username, password_hash, full_name, is_admin) VALUES
('admin@example.com', '13800138000', 'admin', crypt('Test123!', gen_salt('bf')), '系统管理员', TRUE),
('user@example.com', '13900139000', 'testuser', crypt('Test123!', gen_salt('bf')), '测试用户', FALSE);

-- 插入用户偏好
INSERT INTO user_preferences (user_id, default_city_code, default_loan_years, theme) VALUES
(1, 'bj', 30, 'dark'),
(2, 'sh', 25, 'light');

-- 插入测试计算记录
INSERT INTO calculations (user_id, calculation_type, title, input_data, result_data, total_cost, monthly_payment, down_payment, loan_amount) VALUES
(2, 'purchase', '北京首套房购买测算', '{
  "cityCode": "bj",
  "housePrice": 5000000,
  "houseArea": 85,
  "isFirstHome": true,
  "houseAge": 3,
  "isSellerOnly": true,
  "downPaymentRate": 0.35,
  "loanYears": 25,
  "interestRate": 4.2,
  "loanType": "commercial",
  "repaymentType": "equal_installment",
  "hasAgency": true,
  "needsEvaluation": true,
  "needsNotarization": false
}', '{
  "summary": {
    "housePrice": 5000000,
    "totalCost": 5357500,
    "initialPayment": 2072500,
    "monthlyPayment": 16425.36
  },
  "loan": {
    "downPayment": 1750000,
    "loanAmount": 3250000,
    "totalInterest": 1677608,
    "totalPayment": 4927608,
    "monthlyPayment": 16425.36
  },
  "tax": {
    "deedTax": 75000,
    "valueAddedTax": 0,
    "personalIncomeTax": 0,
    "stampDuty": 0,
    "totalTax": 75000
  },
  "fee": {
    "agencyFee": 100000,
    "evaluationFee": 10000,
    "notarizationFee": 0,
    "loanServiceFee": 32500,
    "insuranceFee": 1625,
    "totalFee": 143125
  }
}', 5357500, 16425.36, 1750000, 3250000);

-- 插入还款计划示例
INSERT INTO repayment_schedules (calculation_id, month_number, payment_date, principal, interest, total_payment, remaining_balance)
SELECT 
    1 as calculation_id,
    generate_series(1, 12) as month_number,
    CURRENT_DATE + (generate_series(1, 12) || ' months')::interval as payment_date,
    10000 + (generate_series(1, 12) * 100) as principal,
    5000 - (generate_series(1, 12) * 50) as interest,
    15000 + (generate_series(1, 12) * 50) as total_payment,
    3250000 - (generate_series(1, 12) * 10100) as remaining_balance;

-- ============================================
-- 完成提示
-- ============================================
SELECT '数据库初始化完成！' as message;
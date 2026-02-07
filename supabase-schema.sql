-- Supabase数据库配置脚本
-- 在Supabase SQL编辑器中执行

-- 1. 创建会员表
CREATE TABLE IF NOT EXISTS members (
    phone VARCHAR(11) PRIMARY KEY,
    member_name VARCHAR(50) NOT NULL,
    points_balance INT DEFAULT 0,
    total_consumed INT DEFAULT 0,
    level VARCHAR(20) DEFAULT 'bronze',
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 创建积分记录表
CREATE TABLE IF NOT EXISTS point_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(11) NOT NULL REFERENCES members(phone) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL,
    points INT NOT NULL,
    description VARCHAR(255),
    operator VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_point_records_phone ON point_records(phone);
CREATE INDEX IF NOT EXISTS idx_point_records_created_at ON point_records(created_at DESC);

-- 3. 创建兑换商品表
CREATE TABLE IF NOT EXISTS exchange_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    points_required INT NOT NULL,
    stock INT DEFAULT 0,
    image_url TEXT,
    description TEXT,
    sort_order INT DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exchange_products_status ON exchange_products(status);
CREATE INDEX IF NOT EXISTS idx_exchange_products_sort ON exchange_products(sort_order);

-- 4. 创建兑换订单表
CREATE TABLE IF NOT EXISTS exchange_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_no VARCHAR(50) NOT NULL UNIQUE,
    phone VARCHAR(11) NOT NULL REFERENCES members(phone) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES exchange_products(id),
    product_name VARCHAR(100) NOT NULL,
    product_image TEXT,
    points_used INT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    remark VARCHAR(255),
    verified_by VARCHAR(50),
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exchange_orders_phone ON exchange_orders(phone);
CREATE INDEX IF NOT EXISTS idx_exchange_orders_order_no ON exchange_orders(order_no);
CREATE INDEX IF NOT EXISTS idx_exchange_orders_status ON exchange_orders(status);
CREATE INDEX IF NOT EXISTS idx_exchange_orders_created_at ON exchange_orders(created_at DESC);

-- 5. 创建扣减积分和库存的函数
CREATE OR REPLACE FUNCTION redeem_product(
    p_phone VARCHAR(11),
    p_points INTEGER,
    p_product_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
    v_stock INTEGER;
    v_current_points INTEGER;
BEGIN
    -- 检查商品库存
    SELECT stock INTO v_stock FROM exchange_products WHERE id = p_product_id;
    
    IF v_stock != -1 AND v_stock <= 0 THEN
        RAISE EXCEPTION '商品库存不足';
    END IF;
    
    -- 检查积分
    SELECT points_balance INTO v_current_points FROM members WHERE phone = p_phone;
    
    IF v_current_points < p_points THEN
        RAISE EXCEPTION '积分不足';
    END IF;
    
    -- 扣减积分
    UPDATE members 
    SET points_balance = points_balance - p_points,
        updated_at = NOW()
    WHERE phone = p_phone;
    
    -- 扣减库存
    IF v_stock != -1 THEN
        UPDATE exchange_products 
        SET stock = stock - 1,
            updated_at = NOW()
        WHERE id = p_product_id;
    END IF;
    
    RETURN TRUE;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error: %', SQLERRM;
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. 创建退还积分的函数
CREATE OR REPLACE FUNCTION refund_points(
    p_phone VARCHAR(11),
    p_points INTEGER
)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE members 
    SET points_balance = points_balance + p_points,
        updated_at = NOW()
    WHERE phone = p_phone;
    
    RETURN TRUE;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error: %', SQLERRM;
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. 创建更新会员等级的函数
CREATE OR REPLACE FUNCTION update_member_level(p_phone VARCHAR(11))
RETURNS VOID AS $$
DECLARE
    v_total_consumed INTEGER;
    v_new_level VARCHAR(20);
BEGIN
    SELECT total_consumed INTO v_total_consumed FROM members WHERE phone = p_phone;
    
    IF v_total_consumed >= 5000 THEN
        v_new_level := 'gold';
    ELSIF v_total_consumed >= 1000 THEN
        v_new_level := 'silver';
    ELSE
        v_new_level := 'bronze';
    END IF;
    
    UPDATE members 
    SET level = v_new_level,
        updated_at = NOW()
    WHERE phone = p_phone;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. 插入示例数据
-- 示例商品
INSERT INTO exchange_products (name, type, points_required, stock, description, sort_order) VALUES
('维生素C泡腾片', 'gift', 500, 20, '补充维生素C，增强免疫力，口感清爽', 1),
('医用口罩套装', 'gift', 300, 15, '三层防护，舒适透气，独立包装50只装', 2),
('电子体温计', 'gift', 800, 8, '快速测温，精准显示，记忆功能', 3),
('钙片礼盒装', 'gift', 1200, 5, '补钙强骨，适合全家，科学配方', 4)
ON CONFLICT DO NOTHING;

-- 9. 启用RLS安全策略（可选）
-- ALTER TABLE members ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE exchange_products ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE exchange_orders ENABLE ROW LEVEL SECURITY;

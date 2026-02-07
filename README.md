# 微信小程序项目配置

## 1. 项目配置

### AppID配置
在 `project.config.json` 中替换为你自己的小程序AppID：
```json
{
  "appid": "your-wechat-miniprogram-appid"
}
```

### 域名配置
在小程序后台添加以下为合法域名：
- Supabase API地址
- 静态资源CDN地址

## 2. 环境变量

创建 `.env` 文件配置环境变量：

```env
# Supabase配置
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

## 3. 数据库配置

### 需要创建的Supabase函数

#### 1. 扣减积分和库存（redeem_product）
```sql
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
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

#### 2. 退还积分（refund_points）
```sql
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
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## 4. 运行项目

### 安装依赖
```bash
cd miniprogram
npm install
```

### 开发调试
```bash
# 微信小程序
npm run dev:weapp

# H5预览
npm run dev:h5
```

### 构建发布
```bash
# 微信小程序
npm run build:weapp

# H5发布
npm run build:h5
```

## 5. 目录结构

```
miniprogram/
├── src/
│   ├── app.tsx              # 应用入口
│   ├── app.config.ts        # 全局配置
│   ├── app.scss            # 全局样式
│   │
│   ├── pages/              # 页面
│   │   ├── index/          # 首页
│   │   ├── products/       # 商品列表
│   │   ├── product-detail/ # 商品详情
│   │   ├── orders/        # 订单列表
│   │   └── order-detail/   # 订单详情
│   │
│   ├── components/         # 公共组件
│   ├── services/           # API服务
│   ├── utils/              # 工具函数
│   ├── types/              # 类型定义
│   └── styles/             # 样式文件
│
├── static/                  # 静态资源
├── config/                  # 构建配置
├── package.json
└── README.md
```

## 6. 功能说明

### 核心功能
- **首页**：展示会员信息、积分、快捷入口、最近兑换、热门商品
- **商品列表**：展示可兑换商品，支持分类筛选
- **商品详情**：查看商品详情并兑换
- **订单列表**：展示兑换订单，支持状态筛选
- **订单详情**：展示订单详情和核销码

### 业务流程
1. 用户通过微信授权登录（自动注册会员）
2. 用户浏览商品列表
3. 用户选择商品兑换
4. 系统创建订单并扣减积分
5. 用户凭订单号到门店核销
6. 店员在PC端输入订单号核销

## 7. 注意事项

1. **微信登录**：需要完成微信小程序认证才能使用手机号快捷登录
2. **域名配置**：Supabase域名需要在小程序后台配置为合法域名
3. **用户隐私**：获取用户信息需在隐私政策中说明
4. **订单并发**：兑换时需注意并发控制，防止超卖
5. **错误处理**：所有API调用需有完善的error handling

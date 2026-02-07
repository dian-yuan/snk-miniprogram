# 微信小程序项目 - 圣诺康-新特药会员积分

## 项目概述

基于Taro框架开发的微信小程序，实现会员积分兑换功能。

## 技术栈

- **框架**: Taro 3.x (React)
- **UI库**: 原生组件 + CSS
- **后端**: Supabase
- **样式**: SCSS

## 功能模块

### 1. 首页
- 会员信息展示（头像、姓名、等级）
- 积分余额显示
- 快捷入口导航
- 最近兑换记录
- 热门商品推荐

### 2. 积分兑换
- 商品分类筛选
- 商品列表展示
- 积分余额实时显示
- 商品详情和兑换

### 3. 订单管理
- 订单列表展示
- 状态筛选（待领取/已核销）
- 订单详情查看
- 订单号复制

## 快速开始

### 安装依赖
```bash
cd nest-app/miniprogram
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
```

## 项目结构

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
│   │   ├── orders/         # 订单列表
│   │   └── order-detail/   # 订单详情
│   │
│   ├── components/         # 公共组件
│   │   ├── MemberCard/     # 会员卡片
│   │   ├── ProductCard/     # 商品卡片
│   │   ├── OrderCard/       # 订单卡片
│   │   └── TabBar/          # 底部导航
│   │
│   ├── services/           # API服务层
│   │   ├── supabase.ts     # Supabase客户端
│   │   ├── member.ts       # 会员服务
│   │   ├── product.ts      # 商品服务
│   │   └── order.ts        # 订单服务
│   │
│   ├── utils/              # 工具函数
│   │   ├── format.ts       # 格式化工具
│   │   └── constants.ts    # 常量定义
│   │
│   └── types/              # 类型定义
│       └── index.d.ts
│
├── static/                  # 静态资源
├── config/                  # 构建配置
├── package.json
└── README.md
```

## 配置说明

### Supabase配置

在 `src/services/supabase.ts` 中配置：
```typescript
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
```

### 微信AppID

在 `project.config.json` 中修改：
```json
{
  "appid": "your-appid"
}
```

## API接口

### 会员服务
- `getMember(phone)` - 获取会员信息
- `getPoints(phone)` - 获取积分余额
- `wechatLogin(phone, nickName)` - 微信登录

### 商品服务
- `getProducts(options)` - 获取商品列表
- `getHotProducts(limit)` - 获取热门商品
- `getProduct(id)` - 获取商品详情

### 订单服务
- `createOrder(data)` - 创建订单
- `getMyOrders(phone, options)` - 获取我的订单
- `getOrder(id)` - 获取订单详情

## 会员等级规则

| 等级 | 累计消费金额 |
|------|-------------|
| 青铜会员 | 0-999元 |
| 白银会员 | 1000-4999元 |
| 黄金会员 | 5000元以上 |

## 注意事项

1. 微信登录需要完成小程序认证
2. 需要在小程序后台配置Supabase为合法域名
3. 订单号核销需要在PC端Admin进行

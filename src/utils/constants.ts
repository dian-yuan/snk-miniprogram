/**
 * 常量定义
 */

/**
 * 会员等级规则
 * 根据累计消费金额计算等级
 */
export const MEMBER_LEVELS = {
  bronze: {
    name: '青铜会员',
    minConsumed: 0,
    maxConsumed: 999,
    color: '#CD7F32',
    benefits: []
  },
  silver: {
    name: '白银会员',
    minConsumed: 1000,
    maxConsumed: 4999,
    color: '#C0C0C0',
    benefits: []
  },
  gold: {
    name: '黄金会员',
    minConsumed: 5000,
    maxConsumed: Infinity,
    color: '#FFD700',
    benefits: []
  }
} as const;

/**
 * 积分规则
 */
export const POINTS_RULES = {
  // 消费1元 = 1积分
  earnRate: 1,
  // 积分有效期（0表示永久有效）
  expiryDays: 0
};

/**
 * 订单状态
 */
export const ORDER_STATUS = {
  PENDING: 'pending' as const,
  COMPLETED: 'completed' as const,
  CANCELLED: 'cancelled' as const
};

/**
 * 商品类型
 */
export const PRODUCT_TYPE = {
  GIFT: 'gift' as const,
  COUPON: 'coupon' as const
};

/**
 * 商品状态
 */
export const PRODUCT_STATUS = {
  ACTIVE: 'active' as const,
  INACTIVE: 'inactive' as const
};

/**
 * 会员状态
 */
export const MEMBER_STATUS = {
  ACTIVE: 'active' as const,
  INACTIVE: 'inactive' as const
};

/**
 * 积分记录类型
 */
export const POINT_RECORD_TYPE = {
  EARN: 'earn' as const,
  REDEEM: 'redeem' as const,
  ADJUST: 'adjust' as const
};

/**
 * 存储key
 */
export const STORAGE_KEYS = {
  MEMBER_PHONE: 'snk_member_phone',
  MEMBER_INFO: 'snk_member_info',
  TOKEN: 'snk_token'
} as const;

/**
 * API配置
 */
export const API_CONFIG = {
  TIMEOUT: 15000
} as const;

/**
 * 分页配置
 */
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100
} as const;

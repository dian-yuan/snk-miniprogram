/// <reference types="@tarojs/taro" />

declare module '*.png';
declare module '*.svg';
declare module '*.gif';

interface Window {
  __POWERED_BY_QIANKUN__: boolean;
}

interface Member {
  phone: string;
  member_name: string;
  points_balance: number;
  total_consumed: number;
  level: 'bronze' | 'silver' | 'gold';
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

interface Product {
  id: string;
  name: string;
  type: 'gift' | 'coupon';
  points_required: number;
  stock: number;
  image_url: string | null;
  description: string;
  status: 'active' | 'inactive';
  created_at: string;
}

interface Order {
  id: string;
  order_no: string;
  phone: string;
  product_id: string;
  product_name: string;
  product_image?: string;
  points_used: number;
  status: 'pending' | 'completed' | 'cancelled';
  remark?: string;
  created_at: string;
  updated_at: string;
  verified_at?: string;
  verified_by?: string;
}

interface PointRecord {
  id: string;
  phone: string;
  type: 'earn' | 'redeem' | 'adjust';
  points: number;
  description: string;
  operator?: string;
  created_at: string;
}

declare const Taro: any;

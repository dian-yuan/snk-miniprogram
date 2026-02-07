import { supabase } from './supabase';
import type { Product } from '../../global';

const TABLE_PRODUCTS = 'exchange_products';

export const productService = {
  /**
   * 获取可兑换商品列表
   */
  async getProducts(options?: {
    type?: string;
    status?: string;
  }): Promise<Product[]> {
    let query = supabase
      .from(TABLE_PRODUCTS)
      .select('*')
      .eq('status', 'active')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    
    if (options?.type) {
      query = query.eq('type', options.type);
    }
    
    if (options?.status) {
      query = query.eq('status', options.status);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('获取商品列表失败:', error);
      return [];
    }
    
    return data || [];
  },

  /**
   * 获取热门商品（按sort_order排序前6个）
   */
  async getHotProducts(limit: number = 6): Promise<Product[]> {
    const { data, error } = await supabase
      .from(TABLE_PRODUCTS)
      .select('*')
      .eq('status', 'active')
      .order('sort_order', { ascending: true })
      .limit(limit);
    
    if (error) {
      console.error('获取热门商品失败:', error);
      return [];
    }
    
    return data || [];
  },

  /**
   * 获取商品详情
   */
  async getProduct(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from(TABLE_PRODUCTS)
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('获取商品详情失败:', error);
      return null;
    }
    
    return data;
  },

  /**
   * 检查商品是否可兑换
   */
  async canRedeem(product: Product, currentPoints: number): Promise<{
    canRedeem: boolean;
    reason?: string;
  }> {
    // 检查状态
    if (product.status !== 'active') {
      return { canRedeem: false, reason: '商品已下架' };
    }
    
    // 检查库存
    if (product.stock !== -1 && product.stock <= 0) {
      return { canRedeem: false, reason: '商品已售罄' };
    }
    
    // 检查积分
    if (currentPoints < product.points_required) {
      return { canRedeem: false, reason: '积分不足' };
    }
    
    return { canRedeem: true };
  },

  /**
   * 获取商品类型列表
   */
  async getProductTypes(): Promise<string[]> {
    const { data, error } = await supabase
      .from(TABLE_PRODUCTS)
      .select('type')
      .eq('status', 'active');
    
    if (error) {
      console.error('获取商品类型失败:', error);
      return [];
    }
    
    // 去重
    const types = [...new Set(data?.map(item => item.type) || [])];
    return types;
  }
};

export default productService;

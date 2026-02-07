import { supabase } from './supabase';
import type { Order } from '../../global';

const TABLE_ORDERS = 'exchange_orders';

export const orderService = {
  /**
   * 生成订单号
   * 格式: SNK + 年月日 + 6位随机数
   */
  generateOrderNo(): string {
    const date = new Date();
    const yyyyMMdd = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString().slice(2, 8);
    return `SNK${yyyyMMdd}${random}`;
  },

  /**
   * 创建兑换订单
   * 包含事务逻辑：创建订单 + 扣减积分 + 扣减库存
   */
  async createOrder(orderData: {
    phone: string;
    productId: string;
    productName: string;
    productImage?: string;
    pointsUsed: number;
  }): Promise<Order | null> {
    const orderNo = this.generateOrderNo();
    
    const newOrder = {
      order_no: orderNo,
      phone: orderData.phone,
      product_id: orderData.productId,
      product_name: orderData.productName,
      product_image: orderData.productImage,
      points_used: orderData.pointsUsed,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    // 创建订单
    const { data: order, error: orderError } = await supabase
      .from(TABLE_ORDERS)
      .insert([newOrder])
      .select()
      .single();
    
    if (orderError) {
      console.error('创建订单失败:', orderError);
      return null;
    }
    
    // 使用RPC扣减积分和库存（事务操作）
    const { error: rpcError } = await supabase.rpc('redeem_product', {
      p_phone: orderData.phone,
      p_points: orderData.pointsUsed,
      p_product_id: orderData.productId
    });
    
    if (rpcError) {
      console.error('扣减积分/库存失败:', rpcError);
      // 订单已创建，需要回滚或标记异常
      await supabase
        .from(TABLE_ORDERS)
       : 'cancelled', remark: '积分扣减失败' })
 .update({ status        .eq('id', order.id);
      
      return null;
    }
    
    return order;
  },

  /**
   * 获取我的订单列表
   */
  async getMyOrders(phone: string, options?: {
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<Order[]> {
    let query = supabase
      .from(TABLE_ORDERS)
      .select('*')
      .eq('phone', phone)
      .order('created_at', { ascending: false });
    
    if (options?.status) {
      query = query.eq('status', options.status);
    }
    
    if (options?.limit) {
      query = query.limit(options.limit);
    }
    
    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('获取订单列表失败:', error);
      return [];
    }
    
    return data || [];
  },

  /**
   * 获取订单详情
   */
  async getOrder(id: string): Promise<Order | null> {
    const { data, error } = await supabase
      .from(TABLE_ORDERS)
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('获取订单详情失败:', error);
      return null;
    }
    
    return data;
  },

  /**
   * 根据订单号获取订单
   */
  async getOrderByNo(orderNo: string): Promise<Order | null> {
    const { data, error } = await supabase
      .from(TABLE_ORDERS)
      .select('*')
      .eq('order_no', orderNo)
      .single();
    
    if (error) {
      console.error('获取订单失败:', error);
      return null;
    }
    
    return data;
  },

  /**
   * 核销订单（多店核销）
   * 由PC端Admin调用
   */
  async verifyOrder(orderNo: string, operatorPhone: string, storeId?: string): Promise<Order | null> {
    // 查询订单
    const order = await this.getOrderByNo(orderNo);
    
    if (!order) {
      throw new Error('订单不存在');
    }
    
    if (order.status !== 'pending') {
      throw new Error('订单状态异常，无法核销');
    }
    
    // 更新订单状态
    const { data: updatedOrder, error } = await supabase
      .from(TABLE_ORDERS)
      .update({
        status: 'completed',
        verified_at: new Date().toISOString(),
        verified_by: operatorPhone,
        remark: storeId ? `门店核销: ${storeId}` : '门店核销',
        updated_at: new Date().toISOString()
      })
      .eq('order_no', orderNo)
      .select()
      .single();
    
    if (error) {
      console.error('核销订单失败:', error);
      throw new Error('核销失败');
    }
    
    return updatedOrder;
  },

  /**
   * 取消订单（退还积分）
   */
  async cancelOrder(orderId: string, reason: string): Promise<Order | null> {
    // 查询订单
    const order = await this.getOrder(orderId);
    
    if (!order) {
      throw new Error('订单不存在');
    }
    
    if (order.status !== 'pending') {
      throw new Error('只有待领取的订单可以取消');
    }
    
    // 退还积分
    const { error: refundError } = await supabase.rpc('refund_points', {
      p_phone: order.phone,
      p_points: order.points_used
    });
    
    if (refundError) {
      console.error('退还积分失败:', refundError);
      throw new Error('取消失败');
    }
    
    // 更新订单状态
    const { data: updatedOrder, error } = await supabase
      .from(TABLE_ORDERS)
      .update({
        status: 'cancelled',
        remark: `取消原因: ${reason}`,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId)
      .select()
      .single();
    
    if (error) {
      console.error('取消订单失败:', error);
      throw new Error('取消失败');
    }
    
    return updatedOrder;
  },

  /**
   * 获取订单统计
   */
  async getOrderStats(phone: string): Promise<{
    total: number;
    pending: number;
    completed: number;
    cancelled: number;
  }> {
    const { data, error } = await supabase
      .from(TABLE_ORDERS)
      .select('status')
      .eq('phone', phone);
    
    if (error) {
      console.error('获取订单统计失败:', error);
      return { total: 0, pending: 0, completed: 0, cancelled: 0 };
    }
    
    const stats = {
      total: data?.length || 0,
      pending: data?.filter(o => o.status === 'pending').length || 0,
      completed: data?.filter(o => o.status === 'completed').length || 0,
      cancelled: data?.filter(o => o.status === 'cancelled').length || 0
    };
    
    return stats;
  }
};

export default orderService;

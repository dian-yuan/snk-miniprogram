import { supabase } from './supabase';
import type { Member, PointRecord } from '../../global';

const TABLE_MEMBERS = 'members';
const TABLE_POINT_RECORDS = 'point_records';

export const memberService = {
  /**
   * 根据手机号获取会员信息
   */
  async getMember(phone: string): Promise<Member | null> {
    const { data, error } = await supabase
      .from(TABLE_MEMBERS)
      .select('*')
      .eq('phone', phone)
      .single();
    
    if (error) {
      console.error('获取会员信息失败:', error);
      return null;
    }
    
    return data;
  },

  /**
   * 获取会员积分余额
   */
  async getPoints(phone: string): Promise<number> {
    const { data, error } = await supabase
      .from(TABLE_MEMBERS)
      .select('points_balance')
      .eq('phone', phone)
      .single();
    
    if (error) {
      console.error('获取积分失败:', error);
      return 0;
    }
    
    return data?.points_balance || 0;
  },

  /**
   * 创建新会员（自动注册）
   */
  async createMember(phone: string, memberName: string): Promise<Member | null> {
    const newMember = {
      phone,
      member_name: memberName,
      points_balance: 0,
      total_consumed: 0,
      level: 'bronze',
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from(TABLE_MEMBERS)
      .insert([newMember])
      .select()
      .single();
    
    if (error) {
      console.error('创建会员失败:', error);
      return null;
    }
    
    return data;
  },

  /**
   * 更新会员积分
   */
  async updatePoints(phone: string, newBalance: number): Promise<boolean> {
    const { error } = await supabase
      .from(TABLE_MEMBERS)
      .update({ 
        points_balance: newBalance,
        updated_at: new Date().toISOString()
      })
      .eq('phone', phone);
    
    if (error) {
      console.error('更新积分失败:', error);
      return false;
    }
    
    return true;
  },

  /**
   * 根据消费金额更新会员等级
   * 规则：
   * - bronze: 0-999元
   * - silver: 1000-4999元
   * - gold: 5000元以上
   */
  async updateLevel(phone: string, totalConsumed: number): Promise<boolean> {
    let level: 'bronze' | 'silver' | 'gold' = 'bronze';
    
    if (totalConsumed >= 5000) {
      level = 'gold';
    } else if (totalConsumed >= 1000) {
      level = 'silver';
    }
    
    const { error } = await supabase
      .from(TABLE_MEMBERS)
      .update({ 
        level,
        total_consumed: totalConsumed,
        updated_at: new Date().toISOString()
      })
      .eq('phone', phone);
    
    if (error) {
      console.error('更新等级失败:', error);
      return false;
    }
    
    return true;
  },

  /**
   * 增加积分（消费获得）
   */
  async earnPoints(phone: string, points: number, description: string): Promise<boolean> {
    const { data: member } = await supabase
      .from(TABLE_MEMBERS)
      .select('points_balance, total_consumed')
      .eq('phone', phone)
      .single();
    
    if (!member) {
      return false;
    }
    
    const newBalance = (member.points_balance || 0) + points;
    const newTotalConsumed = (member.total_consumed || 0) + points;
    
    // 更新积分
    const pointsUpdated = await this.updatePoints(phone, newBalance);
    if (!pointsUpdated) return false;
    
    // 记录积分变动
    const { error: recordError } = await supabase
      .from(TABLE_POINT_RECORDS)
      .insert([{
        phone,
        type: 'earn',
        points,
        description,
        created_at: new Date().toISOString()
      }]);
    
    if (recordError) {
      console.error('记录积分失败:', recordError);
      return false;
    }
    
    // 更新会员等级
    await this.updateLevel(phone, newTotalConsumed);
    
    return true;
  },

  /**
   * 获取会员积分记录
   */
  async getPointRecords(phone: string, limit: number = 20): Promise<PointRecord[]> {
    const { data, error } = await supabase
      .from(TABLE_POINT_RECORDS)
      .select('*')
      .eq('phone', phone)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) {
      console.error('获取积分记录失败:', error);
      return [];
    }
    
    return data || [];
  },

  /**
   * 微信登录（自动注册或登录）
   * 1. 获取手机号
   * 2. 检查会员是否存在
   * 3. 不存在则创建
   */
  async wechatLogin(phone: string, nickName: string): Promise<Member | null> {
    let member = await this.getMember(phone);
    
    if (!member) {
      member = await this.createMember(phone, nickName);
    }
    
    return member;
  }
};

export default memberService;

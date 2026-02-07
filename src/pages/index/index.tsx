import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import MemberCard from '../../components/MemberCard';
import OrderCard from '../../components/OrderCard';
import ProductCard from '../../components/ProductCard';
import { memberService } from '../../services/member';
import { productService } from '../../services/product';
import { orderService } from '../../services/order';
import type { Member, Product, Order } from '../../global';
import { formatDateTime } from '../../utils/format';
import './index.scss';

const Index: React.FC = () => {
  const [member, setMember] = useState<Member | null>(null);
  const [hotProducts, setHotProducts] = useState<Product[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // 获取会员信息
      const phone = Taro.getStorageSync('snk_member_phone');
      if (phone) {
        const memberInfo = await memberService.getMember(phone);
        setMember(memberInfo);
      }
      
      // 获取热门商品
      const products = await productService.getHotProducts(6);
      setHotProducts(products);
      
      // 获取最近订单
      if (phone) {
        const orders = await orderService.getMyOrders(phone, { limit: 2 });
        setRecentOrders(orders);
      }
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateToProducts = () => {
    Taro.switchTab({
      url: '/pages/products/index'
    });
  };

  const handleNavigateToOrders = () => {
    Taro.switchTab({
      url: '/pages/orders/index'
    });
  };

  if (loading) {
    return (
      <View className='page-loading'>
        <View className='loading-spinner' />
        <Text className='loading-text'>加载中...</Text>
      </View>
    );
  }

  return (
    <View className='index-page'>
      {/* 品牌头部 */}
      <View className='brand-header'>
        <View className='brand-info'>
          <View className='brand-logo'>
            <Text className='logo-icon'>🏥</Text>
          </View>
          <View className='brand-text'>
            <Text className='brand-name'>圣诺康大药房</Text>
            <Text className='brand-subname'>新特药大药房 · 会员积分</Text>
          </View>
        </View>
      </View>

      {/* 会员卡片 */}
      {member && (
        <MemberCard
          name={member.member_name}
          level={member.level as 'bronze' | 'silver' | 'gold'}
          points={member.points_balance}
        />
      )}

      {/* 快捷入口 */}
      <View className='quick-actions'>
        <View className='action-item' onClick={handleNavigateToProducts}>
          <View className='action-icon' style={{ background: 'linear-gradient(135deg, #F0F7FF 0%, #E8F1FA 100%)' }}>
            <Text className='icon'>🎁</Text>
          </View>
          <Text className='action-text'>积分兑换</Text>
        </View>
        <View className='action-item' onClick={handleNavigateToOrders}>
          <View className='action-icon' style={{ background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)' }}>
            <Text className='icon'>📋</Text>
          </View>
          <Text className='action-text'>我的订单</Text>
        </View>
        <View className='action-item'>
          <View className='action-icon' style={{ background: 'linear-gradient(135deg, #C6F6D5 0%, #9AE6B4 100%)' }}>
            <Text className='icon'>📊</Text>
          </View>
          <Text className='action-text'>积分记录</Text>
        </View>
        <View className='action-item'>
          <View className='action-icon' style={{ background: 'linear-gradient(135deg, #FEE2E2 0%, #FECACA 100%)' }}>
            <Text className='icon'>🔔</Text>
          </View>
          <Text className='action-text'>消息通知</Text>
        </View>
      </View>

      {/* 最近兑换 */}
      <View className='section-card'>
        <View className='section-header'>
          <View className='section-title'>
            <Text className='title-icon'>📦</Text>
            <Text className='title-text'>最近兑换</Text>
          </View>
          <View className='view-more' onClick={handleNavigateToOrders}>
            <Text className='view-more-text'>查看全部</Text>
            <Text className='view-more-icon'>›</Text>
          </View>
        </View>
        
        {recentOrders.length > 0 ? (
          <View className='order-list'>
            {recentOrders.map((order) => (
              <OrderCard
                key={order.id}
                id={order.id}
                orderNo={order.order_no}
                productName={order.product_name}
                productImage={order.product_image}
                pointsUsed={order.points_used}
                status={order.status as 'pending' | 'completed' | 'cancelled'}
                createdAt={order.created_at}
              />
            ))}
          </View>
        ) : (
          <View className='empty-orders'>
            <Text className='empty-text'>暂无兑换记录</Text>
          </View>
        )}
      </View>

      {/* 热门兑换 */}
      <View className='section-card'>
        <View className='section-header'>
          <View className='section-title'>
            <Text className='title-icon'>🔥</Text>
            <Text className='title-text'>热门兑换</Text>
          </View>
          <View className='view-more' onClick={handleNavigateToProducts}>
            <Text className='view-more-text'>更多</Text>
            <Text className='view-more-icon'>›</Text>
          </View>
        </View>
        
        <View className='product-grid'>
          {hotProducts.slice(0, 6).map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              description={product.description}
              imageUrl={product.image_url || undefined}
              pointsRequired={product.points_required}
              stock={product.stock}
            />
          ))}
        </View>
      </View>

      {/* 底部TabBar占位 */}
      <View className='tab-bar-placeholder' />
    </View>
  );
};

export default Index;

import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, ScrollView } from '@tarojs/components';
import OrderCard from '../../components/OrderCard';
import { orderService } from '../../services/order';
import type { Order } from '../../global';
import './index.scss';

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const filters = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待领取' },
    { key: 'completed', label: '已核销' }
  ];

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async (status?: string) => {
    try {
      setLoading(true);
      
      const phone = Taro.getStorageSync('snk_member_phone');
      if (!phone) {
        setOrders([]);
        return;
      }
      
      const orderList = await orderService.getMyOrders(phone, { status });
      setOrders(orderList);
    } catch (error) {
      console.error('加载订单失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = async (filterKey: string) => {
    setActiveFilter(filterKey);
    
    const status = filterKey === 'all' ? undefined : filterKey;
    await loadOrders(status);
  };

  return (
    <View className='orders-page'>

      {/* 导航栏 */}
      <View className='nav-bar'>
        <View className='back-btn' onClick={() => Taro.switchTab({ url: '/pages/index/index' })}>
          <Text className='back-icon'>‹</Text>
        </View>
        <Text className='nav-title'>我的订单</Text>
        <View className='nav-placeholder' />
      </View>

      {/* 筛选栏 */}
      <View className='filter-bar'>
        {filters.map((filter) => (
          <View 
            key={filter.key}
            className={`filter-item ${activeFilter === filter.key ? 'active' : ''}`}
            onClick={() => handleFilterChange(filter.key)}
          >
            <Text className='filter-text'>{filter.label}</Text>
          </View>
        ))}
      </View>

      {/* 订单列表 */}
      <ScrollView 
        className='order-list'
        scrollY
        scrollWithAnimation
      >
        {loading ? (
          <View className='loading-container'>
            <View className='loading-spinner' />
            <Text className='loading-text'>加载中...</Text>
          </View>
        ) : orders.length > 0 ? (
          orders.map((order) => (
            <OrderCard
              key={order.id}
              id={order.id}
              orderNo={order.order_no}
              productName={order.product_name}
              productImage={order.product_image}
              pointsUsed={order.points_used}
              status={order.status as 'pending' | 'completed' | 'cancelled'}
              createdAt={order.created_at}
              verifiedAt={order.verified_at}
            />
          ))
        ) : (
          <View className='empty-state'>
            <Text className='empty-icon'>📋</Text>
            <Text className='empty-title'>暂无订单</Text>
            <Text className='empty-desc'>快去兑换喜欢的商品吧</Text>
            <View 
              className='go-exchange-btn'
              onClick={() => Taro.switchTab({ url: '/pages/products/index' })}
            >
              <Text className='btn-text'>去兑换</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* 底部TabBar占位 */}
      <View className='tab-bar-placeholder' />
    </View>
  );
};

export default Orders;

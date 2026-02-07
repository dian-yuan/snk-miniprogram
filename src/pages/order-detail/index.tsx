import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import { orderService } from '../../services/order';
import { copyToClipboard } from '../../utils/format';
import type { Order } from '../../global';
import './index.scss';

const OrderDetail: React.FC = () => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const orderId = Taro.getCurrentInstance().router?.params.id;

  useEffect(() => {
    if (orderId) {
      loadOrder(orderId);
    }
  }, [orderId]);

  const loadOrder = async (id: string) => {
    try {
      setLoading(true);
      
      const orderInfo = await orderService.getOrder(id);
      setOrder(orderInfo);
    } catch (error) {
      console.error('加载订单详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyOrderNo = () => {
    if (order) {
      copyToClipboard(order.order_no);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
  };

  const statusLabels: Record<string, string> = {
    pending: '待领取',
    completed: '已核销',
    cancelled: '已取消'
  };

  if (loading) {
    return (
      <View className='order-detail-page'>
        <View className='loading-container'>
          <View className='loading-spinner' />
          <Text className='loading-text'>加载中...</Text>
        </View>
      </View>
    );
  }

  if (!order) {
    return (
      <View className='order-detail-page'>
        <View className='empty-state'>
          <Text className='empty-icon'>📋</Text>
          <Text className='empty-title'>订单不存在</Text>
        </View>
      </View>
    );
  }

  return (
    <View className='order-detail-page'>
      {/* 导航栏 */}
      <View className='nav-bar'>
        <View className='back-btn' onClick={() => Taro.navigateBack()}>
          <Text className='back-icon'>‹</Text>
        </View>
        <Text className='nav-title'>订单详情</Text>
        <View className='nav-placeholder' />
      </View>

      {/* 状态卡片 */}
      <View className={`status-card ${order.status}`}>
        <View className='status-icon'>
          {order.status === 'pending' && '⏱️'}
          {order.status === 'completed' && '✅'}
          {order.status === 'cancelled' && '❌'}
        </View>
        <Text className='status-title'>{statusLabels[order.status]}</Text>
        {order.status === 'pending' && (
          <Text className='status-desc'>请凭订单号到门店领取商品</Text>
        )}
        {order.status === 'completed' && (
          <Text className='status-desc'>商品已核销，感谢您的兑换</Text>
        )}
        {order.status === 'cancelled' && (
          <Text className='status-desc'>订单已取消，积分已退还</Text>
        )}
      </View>

      <ScrollView className='content-scroll' scrollY>
        {/* 订单信息 */}
        <View className='info-section'>
          <View className='section-title'>
            <Text className='title-icon'>📋</Text>
            <Text className='title-text'>订单信息</Text>
          </View>
          <View className='info-row'>
            <Text className='info-label'>订单编号</Text>
            <View className='info-value-wrapper'>
              <Text className='info-value highlight'>{order.order_no}</Text>
            </View>
          </View>
          <View className='info-row'>
            <Text className='info-label'>兑换时间</Text>
            <Text className='info-value'>{formatDate(order.created_at)}</Text>
          </View>
        </View>

        {/* 商品信息 */}
        <View className='info-section'>
          <View className='section-title'>
            <Text className='title-icon'>🎁</Text>
            <Text className='title-text'>商品信息</Text>
          </View>
          <View className='product-row'>
            <View className='product-image'>
              <Text className='image-placeholder'>{order.product_name.charAt(0)}</Text>
            </View>
            <View className='product-info'>
              <Text className='product-name'>{order.product_name}</Text>
              <View className='product-points'>
                <Text className='points-value'>-{order.points_used.toLocaleString()}</Text>
                <Text className='points-label'>积分</Text>
              </View>
            </View>
          </View>
          
          {/* 核销码 */}
          {order.status === 'pending' && (
            <View className='qrcode-section'>
              <View className='qrcode-placeholder'>
                <Text className='qrcode-icon'>📱</Text>
              </View>
              <Text className='qrcode-number'>{order.order_no}</Text>
              <Text className='qrcode-tip'>请向店员出示此订单号进行核销</Text>
            </View>
          )}
          
          {/* 核销信息 */}
          {order.status === 'completed' && order.verified_at && (
            <View className='info-row' style={{ marginTop: 24 }}>
              <Text className='info-label'>核销时间</Text>
              <Text className='info-value'>{formatDate(order.verified_at)}</Text>
            </View>
          )}
        </View>

        {/* 温馨提示 */}
        <View className='tips-section'>
          <View className='section-title'>
            <Text className='title-icon'>💡</Text>
            <Text className='title-text'>温馨提示</Text>
          </View>
          <View className='tips-list'>
            <Text className='tip-item'>1. 请妥善保管订单号，作为领取凭证</Text>
            <Text className='tip-item'>2. 到店后向工作人员出示订单号</Text>
            <Text className='tip-item'>3. 如有疑问请联系圣诺康大药房客服</Text>
          </View>
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      {order.status === 'pending' && (
        <View className='bottom-bar'>
          <View 
            className='copy-btn'
            onClick={handleCopyOrderNo}
          >
            <Text className='btn-text'>复制订单号</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default OrderDetail;

import React from 'react';
import Taro from '@tarojs/taro';
import { View, Text } from '@tarojs/components';
import './index.scss';

interface OrderCardProps {
  id: string;
  orderNo: string;
  productName: string;
  productImage?: string;
  pointsUsed: number;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  verifiedAt?: string;
  onClick?: () => void;
}

const statusLabels: Record<string, string> = {
  pending: '待领取',
  completed: '已核销',
  cancelled: '已取消'
};

const statusClasses: Record<string, string> = {
  pending: 'status-pending',
  completed: 'status-completed',
  cancelled: 'status-cancelled'
};

export const OrderCard: React.FC<OrderCardProps> = ({
  id,
  orderNo,
  productName,
  productImage,
  pointsUsed,
  status,
  createdAt,
  verifiedAt,
  onClick
}) => {
  const handleClick = () => {
    onClick && onClick();
    Taro.navigateTo({
      url: `/pages/order-detail/index?id=${id}`
    });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <View className='order-card' onClick={handleClick}>
      <View className='order-card-header'>
        <Text className='order-no'>订单号: {orderNo}</Text>
        <View className={`order-status ${statusClasses[status]}`}>
          <Text className='status-text'>{statusLabels[status]}</Text>
        </View>
      </View>
      
      <View className='order-card-body'>
        <View className='product-image'>
          {productImage ? (
            <Text className='image-placeholder'>{productName.charAt(0)}</Text>
          ) : (
            <Text className='image-placeholder'>🎁</Text>
          )}
        </View>
        
        <View className='order-info'>
          <Text className='product-name'>{productName}</Text>
          <Text className='order-time'>{formatDate(createdAt)}</Text>
        </View>
        
        <View className='order-points'>
          <Text className='points-value'>-{pointsUsed.toLocaleString()}</Text>
          <Text className='points-label'>积分</Text>
        </View>
      </View>
      
      {status === 'pending' && (
        <View className='order-card-footer'>
          <View className='pickup-tip'>
            <Text className='tip-icon'>ℹ️</Text>
            <Text className='tip-text'>凭订单号到门店领取</Text>
          </View>
        </View>
      )}
      
      {status === 'completed' && verifiedAt && (
        <View className='order-card-footer'>
          <Text className='verify-time'>
            核销时间: {formatDate(verifiedAt)}
          </Text>
        </View>
      )}
    </View>
  );
};

export default OrderCard;

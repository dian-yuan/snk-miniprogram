import React from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Image } from '@tarojs/components';
import './index.scss';

interface ProductCardProps {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  pointsRequired: number;
  stock?: number;
  onClick?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id,
  name,
  description,
  imageUrl,
  pointsRequired,
  stock,
  onClick
}) => {
  const handleClick = () => {
    onClick && onClick();
    Taro.navigateTo({
      url: `/pages/product-detail/index?id=${id}`
    });
  };

  // 根据库存显示不同的标识
  const stockText = stock === -1 
    ? '无限库存' 
    : stock !== undefined 
      ? `库存 ${stock}` 
      : '';

  return (
    <View className='product-card' onClick={handleClick}>
      <View className='product-card-content'>
        <View className='product-image-wrapper'>
          {imageUrl ? (
            <Image 
              src={imageUrl} 
              mode='aspectFill' 
              className='product-image'
            />
          ) : (
            <View className='product-placeholder'>
              <Text className='placeholder-icon'>🎁</Text>
            </View>
          )}
        </View>
        
        <View className='product-info'>
          <Text className='product-name'>{name}</Text>
          {description && (
            <Text className='product-desc'>{description}</Text>
          )}
          <View className='product-footer'>
            <View className='product-points'>
              <Text className='points-value'>{pointsRequired.toLocaleString()}</Text>
              <Text className='points-unit'>积分</Text>
            </View>
            {stockText && (
              <Text className='stock-badge'>{stockText}</Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

export default ProductCard;

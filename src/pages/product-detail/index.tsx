import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import { productService } from '../../services/product';
import { memberService } from '../../services/member';
import { orderService } from '../../services/order';
import type { Product } from '../../global';
import './index.scss';

const ProductDetail: React.FC = () => {
  const [product, setProduct] = useState<Product | null>(null);
  const [currentPoints, setCurrentPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);

  const productId = Taro.getCurrentInstance().router?.params.id;

  useEffect(() => {
    if (productId) {
      loadProduct(productId);
    }
  }, [productId]);

  const loadProduct = async (id: string) => {
    try {
      setLoading(true);
      
      const productInfo = await productService.getProduct(id);
      setProduct(productInfo);
      
      const phone = Taro.getStorageSync('snk_member_phone');
      if (phone) {
        const points = await memberService.getPoints(phone);
        setCurrentPoints(points);
      }
    } catch (error) {
      console.error('加载商品详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (!product) return;
    
    const phone = Taro.getStorageSync('snk_member_phone');
    if (!phone) {
      Taro.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    
    // 校验积分
    if (currentPoints < product.points_required) {
      Taro.showModal({
        title: '积分不足',
        content: `您的积分不足，需要${product.points_required}积分`,
        showCancel: false
      });
      return;
    }
    
    // 确认兑换
    const confirm = await Taro.showModal({
      title: '确认兑换',
      content: `消耗${product.points_required}积分兑换${product.name}`,
      confirmText: '确认兑换',
      cancelText: '取消'
    });
    
    if (!confirm.confirm) return;
    
    try {
      setRedeeming(true);
      
      // 创建订单
      const order = await orderService.createOrder({
        phone,
        productId: product.id,
        productName: product.name,
        productImage: product.image_url || undefined,
        pointsUsed: product.points_required
      });
      
      if (order) {
        Taro.showToast({ title: '兑换成功', icon: 'success' });
        
        // 跳转订单详情
        setTimeout(() => {
          Taro.redirectTo({
            url: `/pages/order-detail/index?id=${order.id}`
          });
        }, 1500);
      } else {
        Taro.showToast({ title: '兑换失败', icon: 'none' });
      }
    } catch (error: any) {
      console.error('兑换失败:', error);
      Taro.showToast({ title: error.message || '兑换失败', icon: 'none' });
    } finally {
      setRedeeming(false);
    }
  };

  const canRedeem = currentPoints >= (product?.points_required || 0);
  const stockText = product?.stock === -1 
    ? '无限库存' 
    : product?.stock !== undefined 
      ? `${product.stock}件` 
      : '';

  if (loading) {
    return (
      <View className='product-detail-page'>
        <View className='loading-container'>
          <View className='loading-spinner' />
          <Text className='loading-text'>加载中...</Text>
        </View>
      </View>
    );
  }

  if (!product) {
    return (
      <View className='product-detail-page'>
        <View className='empty-state'>
          <Text className='empty-icon'>🎁</Text>
          <Text className='empty-title'>商品不存在</Text>
          <Text className='empty-desc'>该商品可能已下架</Text>
        </View>
      </View>
    );
  }

  return (
    <View className='product-detail-page'>
      {/* 导航栏 */}
      <View className='nav-bar transparent'>
        <View className='back-btn' onClick={() => Taro.navigateBack()}>
          <Text className='back-icon'>‹</Text>
        </View>
        <Text className='nav-title'>商品详情</Text>
        <View className='nav-placeholder' />
      </View>

      {/* 商品图片 */}
      <View className='product-image'>
        {product.image_url ? (
          <Image 
            src={product.image_url} 
            mode='aspectFill' 
            className='product-img'
          />
        ) : (
          <View className='image-placeholder'>
            <Text className='placeholder-icon'>🎁</Text>
          </View>
        )}
      </View>

      {/* 商品信息 */}
      <View className='product-info'>
        <Text className='product-name'>{product.name}</Text>
        <Text className='product-desc'>{product.description}</Text>
        
        <View className='product-meta'>
          <View className='meta-item'>
            <Text className='meta-label'>所需积分</Text>
            <Text className='meta-value'>{product.points_required.toLocaleString()}</Text>
          </View>
          <View className='meta-item'>
            <Text className='meta-label'>剩余库存</Text>
            <Text className='meta-value small'>{stockText}</Text>
          </View>
        </View>
      </View>

      {/* 提示卡片 */}
      <View className='tip-card'>
        <Text className='tip-icon'>ℹ️</Text>
        <Text className='tip-text'>
          兑换成功后，凭订单号到圣诺康大药房门店领取商品
        </Text>
      </View>

      {/* 底部操作栏 */}
      <View className='bottom-bar'>
        <View className='user-points'>
          <Text className='points-label'>我的积分</Text>
          <Text className={`points-value ${!canRedeem ? 'insufficient' : ''}`}>
            {currentPoints.toLocaleString()}
          </Text>
        </View>
        <View 
          className={`redeem-btn ${!canRedeem ? 'disabled' : ''}`}
          onClick={canRedeem ? handleRedeem : undefined}
        >
          <Text className='btn-text'>
            {redeeming ? '兑换中...' : `立即兑换 (${product.points_required.toLocaleString()}积分)`}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ProductDetail;

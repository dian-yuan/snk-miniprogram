import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, ScrollView } from '@tarojs/components';
import ProductCard from '../../components/ProductCard';
import { productService } from '../../services/product';
import { memberService } from '../../services/member';
import type { Product } from '../../global';
import './index.scss';

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentPoints, setCurrentPoints] = useState(0);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const filters = [
    { key: 'all', label: '全部' },
    { key: 'gift', label: '实物礼品' },
    { key: 'coupon', label: '优惠券' }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // 获取商品列表
      const productList = await productService.getProducts();
      setProducts(productList);
      
      // 获取当前积分
      const phone = Taro.getStorageSync('snk_member_phone');
      if (phone) {
        const points = await memberService.getPoints(phone);
        setCurrentPoints(points);
      }
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = async (filterKey: string) => {
    setActiveFilter(filterKey);
    
    try {
      setLoading(true);
      const options = filterKey === 'all' 
        ? undefined 
        : { type: filterKey };
      
      const productList = await productService.getProducts(options);
      setProducts(productList);
    } catch (error) {
      console.error('筛选失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className='products-page'>
      {/* 导航栏 */}
      <View className='nav-bar'>
        <View className='back-btn' onClick={() => Taro.switchTab({ url: '/pages/index/index' })}>
          <Text className='back-icon'>‹</Text>
        </View>
        <Text className='nav-title'>积分兑换</Text>
        <View className='nav-placeholder' />
      </View>

      {/* 积分提示栏 */}
      <View className='points-bar'>
        <Text className='points-label'>我的积分</Text>
        <Text className='points-value'>{currentPoints.toLocaleString()}</Text>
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

      {/* 商品列表 */}
      <ScrollView 
        className='product-list'
        scrollY
        scrollWithAnimation
      >
        {loading ? (
          <View className='loading-container'>
            <View className='loading-spinner' />
            <Text className='loading-text'>加载中...</Text>
          </View>
        ) : products.length > 0 ? (
          products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              description={product.description}
              imageUrl={product.image_url || undefined}
              pointsRequired={product.points_required}
              stock={product.stock}
            />
          ))
        ) : (
          <View className='empty-state'>
            <Text className='empty-icon'>🎁</Text>
            <Text className='empty-title'>暂无商品</Text>
            <Text className='empty-desc'>敬请期待更多兑换商品</Text>
          </View>
        )}
      </ScrollView>

      {/* 底部TabBar占位 */}
      <View className='tab-bar-placeholder' />
    </View>
  );
};

export default Products;

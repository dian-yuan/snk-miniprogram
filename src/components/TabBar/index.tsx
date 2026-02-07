import React from 'react';
import Taro from '@tarojs/taro';
import { View, Text } from '@tarojs/components';
import './index.scss';

interface TabBarProps {
  current?: string;
}

interface TabItem {
  key: string;
  label: string;
  icon: string;
  activeIcon: string;
}

const tabs: TabItem[] = [
  {
    key: 'index',
    label: '首页',
    icon: 'home',
    activeIcon: 'home-active'
  },
  {
    key: 'products',
    label: '兑换',
    icon: 'exchange',
    activeIcon: 'exchange-active'
  },
  {
    key: 'orders',
    label: '订单',
    icon: 'order',
    activeIcon: 'order-active'
  }
];

export const TabBar: React.FC<TabBarProps> = ({ current }) => {
  const handleTabClick = (key: string) => {
    const tabMap: Record<string, string> = {
      index: '/pages/index/index',
      products: '/pages/products/index',
      orders: '/pages/orders/index'
    };
    
    Taro.switchTab({
      url: tabMap[key]
    });
  };

  return (
    <View className='custom-tab-bar'>
      {tabs.map((tab) => (
        <View 
          key={tab.key}
          className={`tab-item ${current === tab.key ? 'active' : ''}`}
          onClick={() => handleTabClick(tab.key)}
        >
          <Text className={`tab-icon ${current === tab.key ? 'active' : ''}`}>
            {tab.key === 'index' && '🏠'}
            {tab.key === 'products' && '🎁'}
            {tab.key === 'orders' && '📋'}
          </Text>
          <Text className={`tab-label ${current === tab.key ? 'active' : ''}`}>
            {tab.label}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default TabBar;

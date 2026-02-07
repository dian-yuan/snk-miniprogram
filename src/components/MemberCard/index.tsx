import React from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Image } from '@tarojs/components';
import './index.scss';

interface MemberCardProps {
  name: string;
  level: 'bronze' | 'silver' | 'gold';
  points: number;
  avatar?: string;
  onClick?: () => void;
}

const levelLabels: Record<string, string> = {
  bronze: '青铜会员',
  silver: '白银会员',
  gold: '黄金会员'
};

const levelColors: Record<string, string> = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD700'
};

export const MemberCard: React.FC<MemberCardProps> = ({
  name,
  level,
  points,
  avatar,
  onClick
}) => {
  const handleClick = () => {
    onClick && onClick();
  };

  return (
    <View className='member-card' onClick={handleClick}>
      <View className='member-card-inner'>
        <View className='member-header'>
          <View className='member-info'>
            <View 
              className='member-avatar' 
              style={{ background: `linear-gradient(135deg, #4A90D9 0%, #357ABD 100%)` }}
            >
              {avatar ? (
                <Image 
                  src={avatar} 
                  mode='aspectFill' 
                  className='avatar-image'
                />
              ) : (
                <Text className='avatar-text'>{name.charAt(0)}</Text>
              )}
            </View>
            <View className='member-detail'>
              <Text className='member-name'>{name}</Text>
              <View 
                className='member-badge'
                style={{ background: `linear-gradient(135deg, ${levelColors[level]} 0%, ${levelColors[level]} 100%)` }}
              >
                <Text className='badge-icon'>🌟</Text>
                <Text className='badge-text'>{levelLabels[level]}</Text>
              </View>
            </View>
          </View>
        </View>
        
        <View className='points-display'>
          <View className='points-label'>
            <Text className='label-icon'>🌟</Text>
            <Text className='label-text'>当前积分余额</Text>
          </View>
          <Text className='points-value'>{points.toLocaleString()}</Text>
        </View>
      </View>
    </View>
  );
};

export default MemberCard;

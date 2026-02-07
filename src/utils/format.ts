/**
 * 格式化工具函数
 */

/**
 * 格式化数字为千分位格式
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('zh-CN');
}

/**
 * 格式化积分显示
 */
export function formatPoints(points: number): string {
  return formatNumber(points);
}

/**
 * 格式化手机号（脱敏显示）
 */
export function formatPhone(phone: string): string {
  if (!phone || phone.length < 11) return phone;
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
}

/**
 * 格式化日期
 */
export function formatDate(date: string | Date, format: string = 'YYYY-MM-DD'): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  
  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

/**
 * 格式化日期时间
 */
export function formatDateTime(date: string | Date): string {
  return formatDate(date, 'YYYY-MM-DD HH:mm:ss');
}

/**
 * 格式化相对时间
 */
export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const d = new Date(date);
  const diff = now.getTime() - d.getTime();
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) {
    return `${days}天前`;
  } else if (hours > 0) {
    return `${hours}小时前`;
  } else if (minutes > 0) {
    return `${minutes}分钟前`;
  } else {
    return '刚刚';
  }
}

/**
 * 获取会员等级标签
 */
export function getMemberLevelLabel(level: 'bronze' | 'silver' | 'gold'): string {
  const labels: Record<string, string> = {
    bronze: '青铜会员',
    silver: '白银会员',
    gold: '黄金会员'
  };
  return labels[level] || level;
}

/**
 * 获取会员等级徽章颜色
 */
export function getMemberLevelBadgeStyle(level: 'bronze' | 'silver' | 'gold'): string {
  const colors: Record<string, string> = {
    bronze: '#CD7F32',
    silver: '#C0C0C0',
    gold: '#FFD700'
  };
  return colors[level] || '#CD7F32';
}

/**
 * 获取订单状态标签
 */
export function getOrderStatusLabel(status: 'pending' | 'completed' | 'cancelled'): string {
  const labels: Record<string, string> = {
    pending: '待领取',
    completed: '已核销',
    cancelled: '已取消'
  };
  return labels[status] || status;
}

/**
 * 获取订单状态样式类名
 */
export function getOrderStatusClass(status: 'pending' | 'completed' | 'cancelled'): string {
  const classes: Record<string, string> = {
    pending: 'badge-pending',
    completed: 'badge-completed',
    cancelled: 'badge-cancelled'
  };
  return classes[status] || '';
}

/**
 * 格式化金额（元）
 */
export function formatCurrency(amount: number): string {
  return `¥${amount.toFixed(2)}`;
}

/**
 * 生成订单号
 */
export function generateOrderNo(): string {
  const date = new Date();
  const yyyyMMdd = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString().slice(2, 8);
  return `SNK${yyyyMMdd}${random}`;
}

/**
 * 复制到剪贴板
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await Taro.setClipboardData({
      data: text,
      success: () => {
        Taro.showToast({
          title: '已复制',
          icon: 'success'
        });
      }
    });
    return true;
  } catch (e) {
    console.error('复制失败:', e);
    return false;
  }
}

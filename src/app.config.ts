export default {
  pages: [
    'pages/index/index',
    'pages/products/index',
    'pages/product-detail/index',
    'pages/orders/index',
    'pages/order-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#4A90D9',
    navigationBarTitleText: '圣诺康-新特药会员积分',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F0F7FF'
  },
  tabBar: {
    color: '#718096',
    selectedColor: '#4A90D9',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '首页',
        iconPath: 'static/images/tab-home.png',
        selectedIconPath: 'static/images/tab-home-active.png'
      },
      {
        pagePath: 'pages/products/index',
        text: '兑换',
        iconPath: 'static/images/tab-exchange.png',
        selectedIconPath: 'static/images/tab-exchange-active.png'
      },
      {
        pagePath: 'pages/orders/index',
        text: '订单',
        iconPath: 'static/images/tab-order.png',
        selectedIconPath: 'static/images/tab-order-active.png'
      }
    ]
  },
  style: 'v2',
  sitemapLocation: 'sitemap.json'
};

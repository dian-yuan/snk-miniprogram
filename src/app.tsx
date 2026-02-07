import { Component, ReactNode } from 'react';
import Taro from '@tarojs/taro';
import './app.scss';

class App extends Component<{ children: ReactNode }> {
  componentDidMount() {
    Taro.setStorageSync('brandName', '圣诺康-新特药会员积分');
  }

  onLaunch() {
    console.log('App onLaunch');
  }

  render() {
    return this.props.children;
  }
}

export default App;

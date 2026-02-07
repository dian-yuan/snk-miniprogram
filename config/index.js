// Taro配置
import { defineConfig } from '@tarojs/taro-webpack5-babel presets'

export default defineConfig({
  // 项目名称
  name: 'snk-wechat-miniprogram',
  
  // 项目id
  projectId: 'snk-miniprogram',
  
  // 源码目录
  sourceRoot: 'src',
  
  // 输出目录
  outputRoot: 'dist',
  
  // 设计稿尺寸
  designWidth: 375,
  
  // 设备像素比
  deviceRatio: {
    640: 2.34 / 2,
    750: 1,
    828: 1.81 / 2,
    375: 2 / 1
  },
  
  // Taro原生配置
  taro: {
    // 全局配置
    globalObject: 'typeof global !== "undefined" ? global : wx',
    
    // 编译配置
    compiler: {
      type: 'webpack5',
      prebundle: {
        enable: false
      }
    },
    
    // 插件
    plugin: {
      // 需要安装 @tarojs/plugin-html
      html: {
        minify: false
      }
    }
  },
  
  // Webpack配置
  webpack: {
    // 链式配置
    chainChain: (chain) => {
      // 图片处理
      chain.module
        .rule('image')
        .test(/\.(png|jpe?g|gif|svg)$/)
        .use('image-loader')
        .loader('image-loader')
        .options({
          name: '[name].[ext]',
          limit: 8192
        })
      
      // SCSS处理
      chain.module
        .rule('scss')
        .test(/\.scss$/)
        .use('sass-loader')
        .loader('sass-loader')
        .options({
          sourceMap: false
        })
    },
    
    // 静态资源目录
    staticDirectory: 'static',
    
    // 合并策略
    mergeStrategies: {
      'module.rules': 'prepend'
    }
  },
  
  // 框架: react
  framework: 'react',
  
  // 编译器
  compiler: 'webpack5',
  
  // 业务页面配置
  h5: {
    publicPath: '/',
    staticDirectory: 'static',
    
    // 输出配置
    output: {
      filename: 'js/[name].[hash:8].js',
      chunkFilename: 'js/[name].[chunkhash:8].chunk.js'
    },
    
    // 优化配置
    optimization: {
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            priority: 10
          },
          common: {
            minChunks: 2,
            priority: 5,
            reuseExistingChunk: true
          }
        }
      }
    },
    
    // 打包体积分析
    bundleAnalyzer: false
  },
  
  // 小程序配置
  weapp: {
    // 输出配置
    output: {
      filename: 'js/[name].js',
      chunkFilename: 'js/[name].js'
    }
  }
})

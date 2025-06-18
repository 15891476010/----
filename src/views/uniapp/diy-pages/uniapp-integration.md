# UniApp 端集成指南

本文档说明如何在 UniApp 中集成自定义页面功能，实现从后端获取 HTML 页面内容并动态渲染。

## 1. 后端 API 接口

### 1.1 获取页面内容

```javascript
// 根据路径获取页面内容
GET /api/uniapp/diy-pages/content?path=/custom/page1

// 响应数据
{
  "code": 200,
  "data": {
    "id": 1,
    "name": "自定义页面1",
    "path": "/custom/page1",
    "title": "我的自定义页面",
    "content": "<!DOCTYPE html><html>...</html>",
    "status": "published"
  }
}
```

## 2. UniApp 端实现

### 2.1 创建动态页面组件

在 UniApp 项目中创建一个通用的动态页面组件，使用 web-view 来渲染 HTML 内容：

```vue
<!-- pages/custom/dynamic.vue -->
<template>
  <view class="dynamic-page">
    <!-- 加载状态 -->
    <view v-if="loading" class="loading">
      <text>加载中...</text>
    </view>

    <!-- 错误状态 -->
    <view v-else-if="error" class="error">
      <text>{{ error }}</text>
      <button @click="retry" class="retry-btn">重试</button>
    </view>

    <!-- 使用 web-view 渲染 HTML 内容 -->
    <web-view v-else :src="htmlUrl" @message="handleMessage"></web-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      loading: true,
      error: null,
      pageContent: null,
      htmlUrl: '',
      currentPath: ''
    }
  },

  onLoad(options) {
    this.currentPath = options.path || '/default'
    this.loadPageContent(this.currentPath)
  },

  methods: {
    async loadPageContent(path) {
      try {
        this.loading = true
        this.error = null

        // 调用后端API获取页面内容
        const response = await uni.request({
          url: `${this.$config.apiBaseUrl}/api/uniapp/diy-pages/content`,
          method: 'GET',
          data: { path },
          header: {
            'Authorization': `Bearer ${this.$store.state.token}`
          }
        })

        if (response.data.code === 200) {
          this.pageContent = response.data.data
          await this.createHtmlUrl()
        } else {
          throw new Error(response.data.message || '获取页面内容失败')
        }
      } catch (error) {
        console.error('加载页面内容失败:', error)
        this.error = error.message || '加载失败，请重试'
      } finally {
        this.loading = false
      }
    },

    async createHtmlUrl() {
      try {
        // 将HTML内容转换为可访问的URL
        // 方法1: 使用 data URL (适用于小文件)
        const htmlContent = this.pageContent.content
        const encodedHtml = encodeURIComponent(htmlContent)
        this.htmlUrl = `data:text/html;charset=utf-8,${encodedHtml}`

        // 方法2: 上传到临时服务器 (推荐用于大文件)
        // const response = await this.uploadHtmlToTempServer(htmlContent)
        // this.htmlUrl = response.tempUrl

      } catch (error) {
        console.error('创建HTML URL失败:', error)
        this.error = '页面渲染失败'
      }
    },

    async uploadHtmlToTempServer(htmlContent) {
      // 将HTML内容上传到临时服务器，返回可访问的URL
      const response = await uni.request({
        url: `${this.$config.apiBaseUrl}/api/uniapp/diy-pages/temp-html`,
        method: 'POST',
        data: {
          content: htmlContent,
          path: this.currentPath
        },
        header: {
          'Authorization': `Bearer ${this.$store.state.token}`,
          'Content-Type': 'application/json'
        }
      })

      return response.data.data
    },

    handleMessage(event) {
      // 处理来自 web-view 的消息
      console.log('收到web-view消息:', event.detail.data)

      const message = event.detail.data[0]
      if (message.type === 'navigate') {
        // 处理页面跳转
        uni.navigateTo({
          url: message.url
        })
      } else if (message.type === 'showToast') {
        // 处理Toast显示
        uni.showToast({
          title: message.title,
          icon: message.icon || 'none'
        })
      }
    },

    retry() {
      this.loadPageContent(this.currentPath)
    }
  }
}
</script>

<style scoped>
.dynamic-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.loading, .error {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #666;
}

.error {
  color: #f56c6c;
}

.retry-btn {
  margin-top: 20px;
  padding: 10px 20px;
  background-color: #007aff;
  color: white;
  border: none;
  border-radius: 6px;
}
</style>
```

### 2.2 页面使用示例

```javascript
// 在其他页面中跳转到动态页面
uni.navigateTo({
  url: '/pages/custom/dynamic?path=/custom/page1'
})

// 或者在tabBar中配置
// pages.json
{
  "pages": [
    {
      "path": "pages/custom/dynamic",
      "style": {
        "navigationBarTitleText": "自定义页面",
        "enablePullDownRefresh": false
      }
    }
  ]
}
```

### 2.3 路由配置

在 `pages.json` 中配置动态路由：

```json
{
  "pages": [
    {
      "path": "pages/custom/dynamic",
      "style": {
        "navigationBarTitleText": "动态页面",
        "enablePullDownRefresh": true
      }
    }
  ],
  "subPackages": [
    {
      "root": "pages/custom",
      "pages": [
        {
          "path": "dynamic",
          "style": {
            "navigationBarTitleText": "自定义页面"
          }
        }
      ]
    }
  ]
}
```

## 3. 高级功能

### 3.1 缓存机制

```javascript
// 在动态页面组件中添加缓存功能
const CACHE_KEY = 'diy_pages_cache'
const CACHE_EXPIRE_TIME = 5 * 60 * 1000 // 5分钟

methods: {
  async loadPageContent(path) {
    // 先检查缓存
    const cachedData = this.getCachedData(path)
    if (cachedData) {
      this.pageContent = cachedData
      await this.createHtmlUrl()
      this.loading = false
      return
    }

    // 缓存未命中，从服务器获取
    try {
      // ... 原有的请求逻辑

      // 缓存数据
      this.setCachedData(path, response.data.data)
    } catch (error) {
      // ... 错误处理
    }
  },

  getCachedData(path) {
    try {
      const cacheStr = uni.getStorageSync(CACHE_KEY)
      if (!cacheStr) return null

      const cache = JSON.parse(cacheStr)
      const item = cache[path]

      if (!item || Date.now() - item.timestamp > CACHE_EXPIRE_TIME) {
        return null
      }

      return item.data
    } catch (error) {
      console.error('读取缓存失败:', error)
      return null
    }
  },

  setCachedData(path, data) {
    try {
      let cache = {}
      const cacheStr = uni.getStorageSync(CACHE_KEY)
      if (cacheStr) {
        cache = JSON.parse(cacheStr)
      }

      cache[path] = {
        data,
        timestamp: Date.now()
      }

      uni.setStorageSync(CACHE_KEY, JSON.stringify(cache))
    } catch (error) {
      console.error('设置缓存失败:', error)
    }
  }
}
```

### 3.2 错误处理和重试

```javascript
methods: {
  async loadPageContent(path, retryCount = 0) {
    const MAX_RETRY = 3

    try {
      // ... 请求逻辑
    } catch (error) {
      console.error(`加载页面内容失败 (尝试 ${retryCount + 1}/${MAX_RETRY + 1}):`, error)

      if (retryCount < MAX_RETRY) {
        // 延迟重试
        setTimeout(() => {
          this.loadPageContent(path, retryCount + 1)
        }, 1000 * (retryCount + 1)) // 递增延迟
      } else {
        this.error = '加载失败，请检查网络连接后重试'
        this.loading = false
      }
    }
  },

  // 手动重试
  retry() {
    this.loadPageContent(this.currentPath)
  }
}
```

## 4. 注意事项

1. **安全性**: 动态加载HTML内容存在XSS风险，需要对内容进行严格的安全检查和过滤。

2. **性能**: web-view 组件可能影响性能，建议使用缓存机制减少重复加载。

3. **兼容性**: 不同平台对web-view的支持可能不同，需要充分测试各平台表现。

4. **通信**: web-view与UniApp的通信有限制，需要合理设计消息传递机制。

5. **调试**: web-view中的页面调试相对困难，建议在开发时提供调试模式。

## 5. 扩展功能

### 5.1 HTML与UniApp通信

在HTML页面中添加与UniApp通信的功能：

```html
<!-- 在HTML页面中添加 -->
<script>
  // 向UniApp发送消息
  function sendMessageToUniApp(type, data) {
    if (window.uni && window.uni.postMessage) {
      window.uni.postMessage({
        data: [{ type, ...data }]
      })
    }
  }

  // 示例：跳转页面
  function navigateToPage(url) {
    sendMessageToUniApp('navigate', { url })
  }

  // 示例：显示Toast
  function showToast(title, icon = 'none') {
    sendMessageToUniApp('showToast', { title, icon })
  }

  // 示例：获取用户信息
  function getUserInfo() {
    sendMessageToUniApp('getUserInfo', {})
  }
</script>
```

### 5.2 支持多主题

```javascript
// 在UniApp中支持主题切换
data() {
  return {
    currentTheme: 'default',
    themes: {
      default: {
        primaryColor: '#007aff',
        backgroundColor: '#f5f5f5'
      },
      dark: {
        primaryColor: '#0a84ff',
        backgroundColor: '#1c1c1e'
      }
    }
  }
},

methods: {
  async createHtmlUrl() {
    // 在生成HTML URL时注入主题变量
    let htmlContent = this.pageContent.content
    const theme = this.themes[this.currentTheme]

    // 替换主题变量
    htmlContent = htmlContent.replace(/\{\{theme\.primaryColor\}\}/g, theme.primaryColor)
    htmlContent = htmlContent.replace(/\{\{theme\.backgroundColor\}\}/g, theme.backgroundColor)

    const encodedHtml = encodeURIComponent(htmlContent)
    this.htmlUrl = `data:text/html;charset=utf-8,${encodedHtml}`
  }
}
```

### 5.3 支持国际化

```javascript
// 添加多语言支持
data() {
  return {
    currentLang: 'zh-CN',
    messages: {
      'zh-CN': {
        loading: '加载中...',
        error: '加载失败',
        retry: '重试'
      },
      'en-US': {
        loading: 'Loading...',
        error: 'Load failed',
        retry: 'Retry'
      }
    }
  }
},

computed: {
  $t() {
    return this.messages[this.currentLang] || this.messages['zh-CN']
  }
}
```

通过以上集成方案，您可以在UniApp端实现动态加载管理后台配置的页面内容，实现真正的"所见即所得"的页面管理体验。

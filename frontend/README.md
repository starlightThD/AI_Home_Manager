# 智能家居系统前端

基于Vue 3 + Element Plus构建的智能家居系统前端界面，包含设备仪表板和控制面板功能。

## 功能特性

- 🏠 **设备仪表板**：查看所有设备状态、统计信息
- 🎛️ **设备控制面板**：单个设备的详细控制界面
- 📱 **响应式设计**：适配桌面和移动设备
- 🔄 **实时状态更新**：模拟设备状态实时变化
- 🎨 **现代化UI**：使用Element Plus组件库
- 🐳 **Docker支持**：容器化部署
- 🔌 **API接口预留**：与后端REST API通信

## 技术栈

- **Vue 3** - 前端框架
- **TypeScript** - 类型安全
- **Element Plus** - UI组件库
- **Pinia** - 状态管理
- **Vue Router** - 路由管理
- **Axios** - HTTP客户端
- **Vite** - 构建工具
- **Docker** - 容器化
- **Nginx** - Web服务器

## 项目结构

```
frontend/
├── src/
│   ├── assets/          # 静态资源
│   ├── components/      # 可复用组件
│   ├── views/           # 页面组件
│   │   ├── Dashboard.vue    # 设备仪表板
│   │   └── ControlPanel.vue # 控制面板
│   ├── stores/          # Pinia状态管理
│   │   └── deviceStore.ts   # 设备状态管理
│   ├── services/        # API服务
│   │   ├── api/         # 真实API接口
│   ├── types/           # TypeScript类型定义
│   ├── router/          # 路由配置
│   ├── styles/          # 样式文件
│   ├── App.vue          # 根组件
│   └── main.ts          # 应用入口
├── public/              # 公共资源
├── docker/              # Docker配置
├── .env.development     # 开发环境变量
├── .env.production      # 生产环境变量
├── vite.config.ts       # Vite配置
├── tsconfig.json        # TypeScript配置
├── package.json         # 依赖管理
├── Dockerfile           # Docker构建文件
├── nginx.conf           # Nginx配置
└── README.md            # 项目文档
```

## 快速开始

### 环境要求

- Node.js 18+
- npm 9+

### 安装依赖

```bash
cd frontend
npm install
```

### 开发环境运行

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

构建产物位于 `dist/` 目录

### 预览生产版本

```bash
npm run preview
```

## Docker部署

### 构建Docker镜像

```bash
docker build -t smart-home-frontend .
```

### 运行容器

```bash
docker run -p 8080:80 smart-home-frontend
```

访问 http://localhost:8080

### 使用docker-compose

```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    environment:
      - VITE_API_BASE_URL=http://backend:8000
    depends_on:
      - backend
```

## API接口

### 设备管理接口

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/api/devices` | 获取设备列表 |
| GET | `/api/devices/{id}` | 获取设备详情 |
| POST | `/api/devices` | 创建设备 |
| PUT | `/api/devices/{id}` | 更新设备 |
| DELETE | `/api/devices/{id}` | 删除设备 |

### 设备控制接口

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/api/devices/{id}/toggle` | 切换设备开关 |
| POST | `/api/devices/{id}/adjust` | 调整设备数值 |
| POST | `/api/devices/{id}/mode` | 切换设备模式 |

### 响应格式

```json
{
  "code": 200,
  "message": "成功",
  "data": {},
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## 与后端集成

### 环境变量配置

创建 `.env.local` 文件：

```bash
VITE_API_BASE_URL=http://localhost:8000
```

### API服务层

项目已实现完整的API服务层，位于 `src/services/api/`，支持：

1. **请求/响应拦截器**
2. **错误统一处理**
3. **认证Token管理**
4. **请求重试机制**

## 开发指南

### 添加新设备类型

1. 在 `src/types/device.ts` 中扩展 `DeviceType` 类型
2. 在控制面板中添加相应的控制组件

### 添加新页面

1. 在 `src/views/` 中创建新的Vue组件
2. 在 `src/router/index.ts` 中添加路由配置
3. 在导航菜单中添加链接

### 样式定制

- 使用Element Plus主题变量进行样式定制
- 在 `src/styles/main.css` 中添加全局样式
- 使用CSS模块或Scoped样式进行组件样式隔离

## 常见问题

### 1. 开发服务器无法启动

检查端口是否被占用：
```bash
lsof -i :3000
```

### 2. TypeScript类型错误

安装缺失的类型声明：
```bash
npm install @types/node --save-dev
```

### 3. Element Plus图标不显示

确保已正确注册图标组件：
```typescript
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
```

### 4. 生产环境API请求失败

检查Nginx代理配置：
```nginx
location /api/ {
  proxy_pass http://backend:8000/;
}
```

## 后续开发计划

1. **实时通信** - 添加WebSocket支持
2. **用户认证** - 登录/注册功能
3. **数据可视化** - 能耗图表分析
4. **移动端应用** - PWA支持
5. **多语言支持** - 国际化
6. **自动化规则** - 场景模式配置

## 许可证

MIT License
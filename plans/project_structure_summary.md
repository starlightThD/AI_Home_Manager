# 智能家居学习系统 - 项目结构总结

## 项目概述
已成功创建完整的智能家居学习系统项目结构，包含以下主要模块：

## 项目架构图

```mermaid
graph TB
    subgraph "智能家居学习系统"
        A[前端 Vue 3] --> B[后端 Flask API]
        B --> C[MySQL 数据库]
        B --> D[机器学习服务]
        A --> E[WebSocket 实时通信]
        D --> F[规则挖掘引擎]
        D --> G[行为预测模型]
    end
    
    subgraph "基础设施"
        H[Docker 容器化]
        I[Nginx 反向代理]
        J[自动化脚本]
    end
    
    B --> H
    A --> H
    C --> H
    H --> I
```

## 目录结构详情

### 1. 文档层 (docs/)
- `requirements.md` - 需求文档
- `api-docs.md` - API接口文档
- `database-schema.md` - 数据库设计文档
- `deployment-guide.md` - 部署指南
- `README.md` - 项目总览

### 2. 基础设施层 (infrastructure/)
- **docker/** - Docker配置
  - `docker-compose.yml` - 开发环境编排
  - `docker-compose.prod.yml` - 生产环境编排
  - 各服务Dockerfile
- **nginx/** - Web服务器配置
  - `nginx.conf` - Nginx配置
  - `ssl/` - SSL证书目录
- **scripts/** - 自动化脚本
  - `setup-dev.sh` - 开发环境安装
  - `deploy.sh` - 部署脚本
  - `backup-db.sh` - 数据库备份

### 3. 后端服务 (backend/)
- **核心文件**
  - `app.py` - Flask应用入口
  - `requirements.txt` - Python依赖
  - `config.py` - 配置文件
- **API层 (src/api/)**
  - 设备、规则、认证、日志接口
- **业务逻辑层 (src/services/)**
  - 设备服务、规则引擎、WebSocket服务、数据模拟
- **机器学习模块 (src/ml/)**
  - 数据预处理、规则挖掘、行为预测、模型管理
- **数据层**
  - 数据模型 (src/models/)
  - 数据库会话 (src/database/)
  - 数据验证模式 (src/schemas/)
- **工具层 (src/utils/)**
  - 日志、辅助函数、验证器
- **测试层 (tests/)**
  - API测试、服务测试、ML测试

### 4. 前端应用 (frontend/)
- **Vue 3 + Vite架构**
- **组件化设计**
  - 基础组件 (common/)
  - 布局组件 (layout/)
  - 设备组件 (devices/)
  - 规则组件 (rules/)
  - 图表组件 (charts/)
- **页面视图 (views/)**
  - 仪表盘、设备管理、规则管理、数据分析等
- **状态管理 (store/)**
  - Pinia状态管理，模块化设计
- **组合式函数 (composables/)**
  - WebSocket、设备、规则、图表Hook
- **API层 (api/)**
  - Axios实例，模块化API调用
- **工具函数 (utils/)**
  - 常量、辅助函数、格式化、验证器

### 5. 可选模块
- **ml-service/** - 独立机器学习服务
- **database/** - 数据库脚本
  - 初始化SQL、种子数据、迁移脚本

## 技术栈总结

| 组件 | 技术选择 | 说明 |
|------|----------|------|
| 后端 | Python Flask | RESTful API，轻量级框架 |
| 前端 | Vue 3 + Vite | 现代前端框架，快速构建 |
| 数据库 | MySQL | 关系型数据库，存储设备数据和用户行为 |
| 实时通信 | WebSocket | 设备状态实时更新 |
| 机器学习 | scikit-learn + Apriori | 行为规则挖掘和预测 |
| 容器化 | Docker + Docker Compose | 环境一致性，快速部署 |
| 反向代理 | Nginx | 负载均衡，SSL终止 |

## 下一步建议

1. **填充核心配置文件** - 完善docker-compose、环境变量等配置
2. **实现基础API** - 先完成用户认证和设备管理基础功能
3. **搭建数据库** - 创建数据表结构，初始化数据
4. **开发前端基础界面** - 实现登录、仪表盘等核心页面
5. **集成机器学习模块** - 实现数据收集和规则挖掘功能
6. **测试与部署** - 编写测试用例，配置生产环境部署

## 项目特点
- **模块化设计** - 各功能模块分离，便于维护和扩展
- **前后端分离** - API驱动，支持多客户端
- **实时性** - WebSocket支持设备状态实时更新
- **智能化** - 机器学习分析用户行为模式
- **容器化** - Docker支持快速部署和环境一致性
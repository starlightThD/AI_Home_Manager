#!/bin/bash

# ============================================
# 智能家居行为学习系统 - 一键启动脚本
# ============================================

set -e  # 遇到错误时退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目信息
PROJECT_NAME="smart-home-learning-system"
VERSION="1.0.0"

# 显示欢迎信息
print_header() {
    echo -e "${BLUE}"
    echo "╔══════════════════════════════════════════════════════╗"
    echo "║   智能家居行为学习模拟系统 - 一键启动脚本 v${VERSION}   ║"
    echo "╚══════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

# 检查Docker和Docker Compose
check_dependencies() {
    echo -e "${YELLOW}[1/5] 检查系统依赖...${NC}"
    
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker未安装，请先安装Docker${NC}"
        echo "官方安装指南: https://docs.docker.com/get-docker/"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        echo -e "${RED}❌ Docker Compose未安装${NC}"
        read -p "是否自动安装Docker Compose? (y/n): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            echo "正在安装Docker Compose..."
            sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
            sudo chmod +x /usr/local/bin/docker-compose
        else
            exit 1
        fi
    fi
    
    # 检查Docker服务状态
    if ! docker info > /dev/null 2>&1; then
        echo -e "${RED}❌ Docker服务未运行${NC}"
        echo "请启动Docker服务后再运行此脚本"
        exit 1
    fi
    
    echo -e "${GREEN}✅ 系统依赖检查完成${NC}"
}

# 环境检查
check_environment() {
    echo -e "${YELLOW}[2/5] 检查项目环境...${NC}"
    
    # 检查必要的配置文件
    required_files=(
        "docker-compose.yml"
        "backend/.env.example"
        "frontend/.env.example"
    )
    
    for file in "${required_files[@]}"; do
        if [[ ! -f "$file" ]]; then
            echo -e "${RED}❌ 缺少文件: $file${NC}"
            echo "请确保项目文件完整"
            exit 1
        fi
    done
    
    # 复制环境变量示例文件
    if [[ ! -f "backend/.env" ]]; then
        cp backend/.env.example backend/.env
        echo -e "${GREEN}✅ 已创建后端环境变量文件${NC}"
    fi
    
    if [[ ! -f "frontend/.env" ]]; then
        cp frontend/.env.example frontend/.env
        echo -e "${GREEN}✅ 已创建前端环境变量文件${NC}"
    fi
    
    echo -e "${GREEN}✅ 项目环境检查完成${NC}"
}

# 清理旧容器
cleanup_old_containers() {
    echo -e "${YELLOW}[3/5] 清理旧容器...${NC}"
    
    # 停止并移除旧容器
    if docker-compose ps -q &> /dev/null; then
        echo "停止现有容器..."
        docker-compose down
    fi
    
    # 清理未使用的镜像和卷
    read -p "是否清理未使用的Docker资源? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "清理未使用的资源..."
        docker system prune -f
    fi
    
    echo -e "${GREEN}✅ 清理完成${NC}"
}

# 构建并启动服务
start_services() {
    echo -e "${YELLOW}[4/5] 构建并启动服务...${NC}"
    
    # 拉取基础镜像
    echo "拉取Docker镜像..."
    docker-compose pull --quiet
    
    # 构建服务
    echo "构建服务..."
    docker-compose build --no-cache
    
    # 启动服务
    echo "启动服务..."
    docker-compose up -d
    
    # 等待服务启动
    echo "等待服务就绪..."
    sleep 10
    
    # 检查服务状态
    echo "检查服务状态..."
    docker-compose ps
    
    echo -e "${GREEN}✅ 服务启动完成${NC}"
}

# 显示访问信息
show_access_info() {
    echo -e "${YELLOW}[5/5] 访问信息${NC}"
    echo ""
    echo -e "${GREEN}✅ 所有服务已启动完成！${NC}"
    echo ""
    echo "=============================================="
    echo -e "${BLUE}🌐 前端应用:${NC} http://localhost:5173"
    echo -e "${BLUE}⚡️ 后端API:${NC} http://localhost:8000"
    echo -e "${BLUE}📊 API文档:${NC} http://localhost:8000/docs"
    echo -e "${BLUE}🗄️  MySQL:${NC} localhost:3306 (root/rootpassword)"
    echo -e "${BLUE}🔴 Redis:${NC} localhost:6379"
    echo "=============================================="
    echo ""
    echo -e "${YELLOW}📋 常用命令:${NC}"
    echo "  查看日志:    ./logs.sh"
    echo "  停止服务:    ./stop.sh"
    echo "  重启服务:    ./restart.sh"
    echo "  重置数据库:  ./reset-db.sh"
    echo ""
    echo -e "${YELLOW}📱 快速测试:${NC}"
    echo "  测试后端API: curl http://localhost:8000/api/health"
    echo "  测试前端:    open http://localhost:5173"
    echo ""
    echo -e "${YELLOW}⚠️  首次启动需要初始化数据库，请稍等片刻...${NC}"
}

# 主函数
main() {
    print_header
    
    # 检查参数
    if [[ "$1" == "--help" || "$1" == "-h" ]]; then
        show_help
        exit 0
    fi
    
    if [[ "$1" == "--clean" ]]; then
        cleanup_old_containers
        exit 0
    fi
    
    # 执行步骤
    check_dependencies
    check_environment
    cleanup_old_containers
    start_services
    show_access_info
}

# 显示帮助信息
show_help() {
    echo "使用说明:"
    echo "  ./start.sh          启动所有服务"
    echo "  ./start.sh --clean  清理旧容器"
    echo "  ./start.sh --help   显示帮助"
    echo ""
    echo "环境变量:"
    echo "  COMPOSE_PROFILE=dev  开发环境（默认）"
    echo "  COMPOSE_PROFILE=prod 生产环境"
    echo ""
    echo "示例:"
    echo "  COMPOSE_PROFILE=prod ./start.sh  # 启动生产环境"
}

# 运行主函数
main "$@"

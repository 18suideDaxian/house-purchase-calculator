#!/bin/bash

# ============================================
# 购房金额自动测算系统 - 快速启动脚本
# ============================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_header() {
    echo -e "${BLUE}============================================${NC}"
    echo -e "${BLUE}购房金额自动测算系统 - 快速启动脚本${NC}"
    echo -e "${BLUE}============================================${NC}"
}

print_step() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

check_prerequisites() {
    echo -e "\n${BLUE}检查前置条件...${NC}"
    
    # 检查Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker 未安装"
        echo -e "请先安装 Docker: https://docs.docker.com/get-docker/"
        exit 1
    else
        print_step "Docker 已安装 ($(docker --version))"
    fi
    
    # 检查Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose 未安装"
        echo -e "请先安装 Docker Compose: https://docs.docker.com/compose/install/"
        exit 1
    else
        print_step "Docker Compose 已安装 ($(docker-compose --version))"
    fi
    
    # 检查Git
    if ! command -v git &> /dev/null; then
        print_warning "Git 未安装（可选，用于版本控制）"
    else
        print_step "Git 已安装 ($(git --version))"
    fi
}

setup_environment() {
    echo -e "\n${BLUE}设置环境...${NC}"
    
    # 复制环境变量文件
    if [ ! -f .env ]; then
        cp .env.example .env
        print_step "已创建 .env 文件"
        
        # 提示用户编辑.env文件
        echo -e "${YELLOW}提示：请编辑 .env 文件配置数据库连接和API密钥${NC}"
        echo -e "     使用命令：nano .env 或 vim .env"
    else
        print_step ".env 文件已存在"
    fi
}

start_services() {
    echo -e "\n${BLUE}启动服务...${NC}"
    
    # 启动Docker服务
    echo -e "${YELLOW}正在启动Docker服务...${NC}"
    docker-compose up -d
    
    # 等待服务启动
    echo -e "${YELLOW}等待服务启动...${NC}"
    sleep 15
    
    # 检查服务状态
    echo -e "${YELLOW}检查服务状态...${NC}"
    docker-compose ps
    
    # 测试API健康检查
    echo -e "${YELLOW}测试API健康检查...${NC}"
    if curl -s http://localhost:3000/api/health | grep -q "healthy"; then
        print_step "API服务启动成功"
    else
        print_error "API服务启动失败，请检查日志"
        docker-compose logs api
        exit 1
    fi
}

show_instructions() {
    echo -e "\n${BLUE}============================================${NC}"
    echo -e "${GREEN}🎉 启动成功！${NC}"
    echo -e "${BLUE}============================================${NC}"
    
    echo -e "\n${GREEN}访问地址：${NC}"
    echo -e "   ${BLUE}前端界面：${NC}http://localhost"
    echo -e "   ${BLUE}API文档：${NC}http://localhost:3000/api/docs"
    echo -e "   ${BLUE}数据库管理：${NC}http://localhost:5050 (pgAdmin)"
    echo -e "   ${BLUE}Nginx监控：${NC}http://localhost:8080/nginx_status"
    
    echo -e "\n${GREEN}管理命令：${NC}"
    echo -e "   ${BLUE}查看日志：${NC}docker-compose logs -f"
    echo -e "   ${BLUE}停止服务：${NC}docker-compose down"
    echo -e "   ${BLUE}重启服务：${NC}docker-compose restart"
    echo -e "   ${BLUE}进入容器：${NC}docker-compose exec api bash"
    
    echo -e "\n${GREEN}默认测试账号：${NC}"
    echo -e "   ${BLUE}邮箱：${NC}admin@example.com"
    echo -e "   ${BLUE}密码：${NC}Test123!"
    
    echo -e "\n${GREEN}使用说明：${NC}"
    echo -e "   1. 打开 http://localhost 进入计算器界面"
    echo -e "   2. 输入房屋信息和贷款参数"
    echo -e "   3. 点击计算按钮获取详细结果"
    echo -e "   4. 可以导出PDF或Excel报告"
    echo -e "   5. 支持保存计算记录和历史查询"
    
    echo -e "\n${BLUE}============================================${NC}"
}

main() {
    print_header
    check_prerequisites
    setup_environment
    start_services
    show_instructions
}

# 如果直接运行脚本，则执行main函数
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
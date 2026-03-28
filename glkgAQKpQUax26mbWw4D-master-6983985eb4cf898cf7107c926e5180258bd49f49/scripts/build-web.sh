#!/bin/bash

# 蒙马商管公司租赁系统 - Web 版本构建脚本
# 一键生成可部署的静态 Web 包

set -e

echo "======================================"
echo "  蒙马商管公司租赁系统 - Web 构建"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查依赖
check_dependencies() {
    echo -e "${YELLOW}检查依赖...${NC}"
    
    if ! command -v node &> /dev/null; then
        echo -e "${RED}错误：Node.js 未安装${NC}"
        echo "请先安装 Node.js：https://nodejs.org/"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}错误：npm 未安装${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✓ 依赖检查完成${NC}"
    echo ""
}

# 安装项目依赖
install_dependencies() {
    echo -e "${YELLOW}安装项目依赖...${NC}"
    npm install
    echo -e "${GREEN}✓ 依赖安装完成${NC}"
    echo ""
}

# 构建 Web 版本
build_web() {
    echo -e "${YELLOW}开始构建 Web 版本...${NC}"
    
    # 清理之前的构建
    rm -rf dist web-build
    
    # 执行 Web 构建
    npm run build:web
    
    # 检查构建结果
    if [ -d "dist" ]; then
        echo -e "${GREEN}✓ Web 构建成功！${NC}"
        echo "构建输出目录：dist/"
        echo ""
        
        # 显示构建文件大小
        echo -e "${YELLOW}构建文件概览：${NC}"
        du -sh dist/* 2>/dev/null | head -10 || true
        echo ""
        
        # 生成 404.html 用于 GitHub Pages 兼容
        if [ -f "dist/index.html" ] && [ ! -f "dist/404.html" ]; then
            cp dist/index.html dist/404.html
            echo -e "${GREEN}✓ 已生成 404.html（GitHub Pages 兼容）${NC}"
        fi
        
        echo ""
        echo -e "${GREEN}🎉 Web 构建完成！${NC}"
        echo ""
        echo "📁 构建输出位置："
        echo "   $(pwd)/dist/"
        echo ""
        echo "🌐 本地预览："
        echo "   cd dist && python3 -m http.server 8000"
        echo "   然后访问：http://localhost:8000"
        echo ""
        
    else
        echo -e "${RED}❌ Web 构建失败！${NC}"
        echo "请检查错误信息并修复后重试"
        exit 1
    fi
}

# 显示帮助
show_help() {
    echo "用法：$0 [选项]"
    echo ""
    echo "选项:"
    echo "  --build, -b        构建 Web 版本（默认）"
    echo "  --install          仅安装依赖"
    echo "  --help, -h         显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  $0                 # 构建 Web 版本"
    echo "  $0 --install       # 仅安装依赖"
    echo ""
}

# 主函数
main() {
    if [ $# -eq 0 ]; then
        # 默认构建 Web
        check_dependencies
        install_dependencies
        build_web
        exit 0
    fi
    
    case "$1" in
        --build|-b)
            check_dependencies
            install_dependencies
            build_web
            ;;
        --install)
            check_dependencies
            install_dependencies
            ;;
        --help|-h)
            show_help
 ;;
        *)
            echo -e "${RED}未知选项：$1${NC}"
            show_help
            exit 1
            ;;
    esac
}

main "$@"
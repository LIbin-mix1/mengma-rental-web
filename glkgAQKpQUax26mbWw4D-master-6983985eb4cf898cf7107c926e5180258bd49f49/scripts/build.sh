#!/bin/bash

# 商管公司租赁系统 - 打包构建脚本
# 支持 Android APK 和 iOS IPA 构建

set -e

echo "======================================"
echo "  商管公司租赁系统 - 打包构建脚本"
echo "======================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查依赖
check_dependencies() {
    echo -e "${YELLOW}检查依赖...${NC}"
    
    if ! command -v node &> /dev/null; then
        echo -e "${RED}错误：Node.js 未安装${NC}"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}错误：npm 未安装${NC}"
        exit 1
    fi
    
    if ! command -v eas &> /dev/null; then
        echo -e "${YELLOW}警告：EAS CLI 未安装，正在安装...${NC}"
        npm install -g eas-cli
    fi
    
    echo -e "${GREEN}✓ 依赖检查完成${NC}"
    echo ""
}

# 安装依赖
install_dependencies() {
    echo -e "${YELLOW}安装项目依赖...${NC}"
    npm install
    echo -e "${GREEN}✓ 依赖安装完成${NC}"
    echo ""
}

# Android 构建
build_android() {
    echo -e "${YELLOW}开始构建 Android APK...${NC}"
    echo ""
    
    # 检查 keystore 配置
    if [ ! -f "android/app-release.keystore" ]; then
        echo -e "${YELLOW}提示：未找到 release keystore${NC}"
        echo "如需生成签名密钥，请执行："
        echo "keytool -genkey -v -keystore android/app-release.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000"
        echo ""
        read -p "是否继续（使用调试模式）？(y/n) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
    
    # 使用 EAS Build
    echo -e "${YELLOW}使用 EAS Build 构建 Android...${NC}"
    eas build -p android --profile production
    
    echo -e "${GREEN}✓ Android 构建完成${NC}"
    echo "APK 文件将可在 EAS 控制台下载"
    echo ""
}

# iOS 构建
build_ios() {
    echo -e "${YELLOW}开始构建 iOS IPA...${NC}"
    echo ""
    
    # 检查 macOS
    if [[ "$OSTYPE" != "darwin"* ]]; then
        echo -e "${RED}警告：iOS 构建需要在 macOS 上执行${NC}"
        echo "您可以使用 EAS Build 云端构建，或在 Mac 上执行以下命令："
        echo "eas build -p ios --profile production"
        echo ""
        read -p "是否继续使用 EAS 云端构建？(y/n) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            echo "跳过 iOS 构建"
            return
        fi
    fi
    
    # 使用 EAS Build
    echo -e "${YELLOW}使用 EAS Build 构建 iOS...${NC}"
    eas build -p ios --profile production
    
    echo -e "${GREEN}✓ iOS 构建完成${NC}"
    echo "IPA 文件将可在 EAS 控制台下载"
    echo ""
}

# 本地 Android 构建（无需 EAS）
build_android_local() {
    echo -e "${YELLOW}本地构建 Android APK（调试模式）...${NC}"
    
    cd android
    ./gradlew assembleDebug
    cd ..
    
    echo -e "${GREEN}✓ 本地构建完成${NC}"
    echo "APK 位置：android/app/build/outputs/apk/debug/app-debug.apk"
    echo ""
}

# 显示帮助
show_help() {
    echo "用法：$0 [选项]"
    echo ""
    echo "选项:"
    echo "  --android, -a      构建 Android APK（使用 EAS）"
    echo "  --ios, -i          构建 iOS IPA（使用 EAS）"
    echo "  --all              构建所有平台"
    echo "  --local-android    本地构建 Android（调试模式，无需 EAS）"
    echo "  --install          仅安装依赖"
    echo "  --help, -h         显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 --android       # 构建 Android"
    echo "  $0 --all           # 构建所有平台"
    echo "  $0 --local-android # 本地调试构建"
    echo ""
}

# 主函数
main() {
    if [ $# -eq 0 ]; then
        show_help
        exit 0
    fi
    
    case "$1" in
        --android|-a)
            check_dependencies
            install_dependencies
            build_android
            ;;
        --ios|-i)
            check_dependencies
            install_dependencies
            build_ios
            ;;
        --all)
            check_dependencies
            install_dependencies
            build_android
            build_ios
            ;;
        --local-android)
            check_dependencies
            install_dependencies
            build_android_local
            ;;
        --install)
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
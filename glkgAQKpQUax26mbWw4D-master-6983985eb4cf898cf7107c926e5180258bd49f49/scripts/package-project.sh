#!/bin/bash

# 蒙马商管公司租赁系统 - 项目打包脚本
# 用法：bash scripts/package-project.sh

set -e

echo "🚀 开始打包蒙马商管公司租赁系统..."

# 创建输出目录
OUTPUT_DIR="dist/packages"
mkdir -p "$OUTPUT_DIR"

# 1. 打包完整项目源码（排除 node_modules 和构建缓存）
echo "📦 打包完整项目源码..."
tar --exclude='node_modules' \
    --exclude='.expo' \
    --exclude='dist' \
    --exclude='web-build' \
    --exclude='.git' \
    --exclude='*.log' \
    -czf "$OUTPUT_DIR/complete-source-code.tar.gz" \
    .

# 2. 打包 Web 版本（如果已构建）
if [ -d "web-build" ]; then
    echo "🌐 打包 Web 版本..."
    tar -czf "$OUTPUT_DIR/web-build.tar.gz" web-build/
else
    echo "⚠️  Web 版本未构建，跳过..."
fi

# 3. 打包 Android 配置
echo "📱 打包 Android 配置..."
tar -czf "$OUTPUT_DIR/android-config.tar.gz" android/ app.json eas.json

# 4. 打包 iOS 配置
echo "🍎 打包 iOS 配置..."
tar -czf "$OUTPUT_DIR/ios-config.tar.gz" ios/ app.json eas.json

# 5. 打包文档资料
echo "📚 打包文档资料..."
tar -czf "$OUTPUT_DIR/documentation.tar.gz" \
    README.md \
    QUICK_START.md \
    DEPLOYMENT_GUIDE.md \
    DETAILED_DEPLOYMENT_GUIDE.md \
    DOWNLOAD_GUIDE.md \
    GITHUB_PAGES_GUIDE.md \
    DEPLOYMENT_COMPLETE.md \
    TODO.md

# 6. 创建 Electron 构建说明
echo "💻 创建 Electron 构建说明..."
cat > "$OUTPUT_DIR/ELECTRON_BUILD_README.txt" << 'EOF'
Electron 桌面应用构建指南

1. 首先构建 Web 版本:
   npm run build:web

2. 构建 Windows 版本:
   npm run electron:build:win

3. 构建 Mac 版本:
   npm run electron:build:mac

4. 构建所有平台:
   npm run electron:build

构建完成后，安装包将在 dist/electron/ 目录下
EOF

# 7. 创建总览文件
echo "📋 创建打包清单..."
cat > "$OUTPUT_DIR/PACKAGE_MANIFEST.txt" << EOF
蒙马商管公司租赁系统 - 打包清单
生成时间：$(date '+%Y-%m-%d %H:%M:%S')
版本：1.0.0

包含文件:
$(ls -lh "$OUTPUT_DIR" | awk '{print $9, "-", $5}')

使用说明:
1. complete-source-code.tar.gz - 完整源代码（推荐开发者使用）
2. web-build.tar.gz - Web 构建版本（直接部署到服务器）
3. android-config.tar.gz - Android 构建配置
4. ios-config.tar.gz - iOS 构建配置
5. documentation.tar.gz - 技术文档和使用手册

注意事项:
- Android 构建需要 Android Studio 和 Java 环境
- iOS 构建需要 macOS 和 Xcode
- Web 版本可直接部署到任何 Web 服务器
- Electron 版本需要先运行 npm install 安装依赖
EOF

# 8. 计算文件大小
echo "📊 计算文件大小..."
du -sh "$OUTPUT_DIR"/* | sort -hr

# 9. 创建校验和文件
echo "🔐 生成文件校验和..."
cd "$OUTPUT_DIR"
sha256sum * > CHECKSUMS.sha256
cd ../..

echo ""
echo "✅ 打包完成！"
echo "📂 输出目录：$OUTPUT_DIR"
echo ""
echo "文件列表:"
ls -lh "$OUTPUT_DIR"
echo ""
echo "💡 提示：可以通过以下方式下载文件："
echo "   - 使用 SCP: scp user@server:$OUTPUT_DIR/*.tar.gz ./downloads/"
echo "   - 使用浏览器访问服务器上的 download-project.html 页面"
echo ""
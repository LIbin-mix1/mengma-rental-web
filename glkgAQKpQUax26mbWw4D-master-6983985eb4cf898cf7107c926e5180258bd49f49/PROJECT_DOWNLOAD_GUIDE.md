# 📦 蒙马商管公司租赁系统 - 项目文件下载指南

## ✅ 已完成打包

项目文件已成功打包，可通过以下方式下载：

### 🌐 方式一：浏览器下载（推荐）

**访问地址：** `http://localhost:8081/download-project.html`

在浏览器中打开上述地址，即可看到所有可下载的文件列表，点击即可下载。

### 📋 可用下载文件

| 文件名 | 大小 | 说明 |
|--------|------|------|
| `complete-source-code.tar.gz` | 2.96 MB | **完整源代码**（推荐开发者使用） |
| `android-config.tar.gz` | 231 KB | Android 构建配置 |
| `ios-config.tar.gz` | 1.64 KB | iOS 构建配置 |
| `documentation.tar.gz` | 17 KB | 技术文档和使用手册 |
| `download-project.html` | 10 KB | 下载页面（离线版） |
| `PACKAGE_MANIFEST.txt` | 0.8 KB | 打包清单 |
| `ELECTRON_BUILD_README.txt` | 0.3 KB | Electron 构建说明 |
| `CHECKSUMS.sha256` | 0.5 KB | 文件校验和 |

---

## 📂 打包内容说明

### 1. 完整源代码 (`complete-source-code.tar.gz`)
包含：
- ✅ 所有 React Native / Expo 源代码
- ✅ Web、Android、iOS 三端配置
- ✅ Firebase 配置文件
- ✅ 组件、屏幕、导航等所有代码
- ✅ 资源文件（图标、启动图等）
- ✅ 项目配置文件（package.json, app.json, eas.json 等）

**排除项：**
- ❌ node_modules（可通过 npm install 重新安装）
- ❌ .expo 缓存目录
- ❌ dist 构建输出目录
- ❌ web-build 构建产物
- ❌ .git 版本控制目录

### 2. Android 配置 (`android-config.tar.gz`)
包含：
- android/ 目录完整配置
- app.json Expo 配置
- eas.json EAS Build 配置

**用于：** 重新构建 Android APK/AAB

### 3. iOS 配置 (`ios-config.tar.gz`)
包含：
- ios/ 目录配置
- app.json Expo 配置
- eas.json EAS Build 配置

**用于：** 重新构建 iOS IPA

### 4. 文档资料 (`documentation.tar.gz`)
包含：
- README.md - 项目介绍
- QUICK_START.md - 快速开始指南
- DEPLOYMENT_GUIDE.md - 部署指南
- DETAILED_DEPLOYMENT_GUIDE.md - 详细部署指南
- DOWNLOAD_GUIDE.md - 下载指南
- GITHUB_PAGES_GUIDE.md - GitHub Pages 部署指南
- DEPLOYMENT_COMPLETE.md - 部署完成报告
- TODO.md - 任务清单

---

## 💻 方式二：命令行下载

### 使用 SCP（从远程服务器）
```bash
# 下载完整源代码
scp user@server:/root/glkgAQKpQUax26mbWw4D/dist/packages/complete-source-code.tar.gz ./downloads/

# 下载所有文件
scp user@server:/root/glkgAQKpQUax26mbWw4D/dist/packages/*.tar.gz ./downloads/
```

### 使用 rsync
```bash
rsync -avz user@server:/root/glkgAQKpQUax26mbWw4D/dist/packages/ ./downloads/
```

---

## 🔍 文件校验

下载完成后，建议使用校验和验证文件完整性：

```bash
# Linux / macOS
sha256sum -c CHECKSUMS.sha256

# Windows (PowerShell)
Get-FileHash *.tar.gz -Algorithm SHA256
```

---

## 🚀 使用下载的源代码

### 1. 解压文件
```bash
tar -xzf complete-source-code.tar.gz
cd glkgAQKpQUax26mbWw4D
```

### 2. 安装依赖
```bash
npm install
```

### 3. 启动项目
```bash
# 开发模式
npm start

# Web 版本
npm run web

# Android
npm run android

# iOS
npm run ios
```

### 4. 构建生产版本
```bash
# Web
npm run build:web

# Android APK
npm run build:android

# iOS IPA
npm run build:ios

# Electron 桌面应用
npm run electron:build
```

---

## 📱 三端构建说明

### Web 端
- 构建命令：`npm run build:web`
- 输出目录：`web-build/`
- 部署：可直接部署到任何 Web 服务器（Nginx、Apache、Vercel、Netlify 等）

### Android 端
- 构建命令：`npm run build:android`
- 需要：EAS Build 账号配置
- 输出：APK 或 AAB 文件

### iOS 端
- 构建命令：`npm run build:ios`
- 需要：Apple Developer 账号 + EAS Build 配置
- 输出：IPA 文件

---

## ⚠️ 注意事项

1. **Firebase 配置**：`src/config/firebase.js` 包含 Firebase 配置信息，请妥善保管
2. **环境变量**：如有敏感信息，建议使用 `.env` 文件管理
3. **依赖版本**：`package.json` 已锁定所有依赖版本，确保环境一致性
4. **构建环境**：
   - Android 构建需要 Android Studio 和 Java JDK
   - iOS 构建需要 macOS 和 Xcode
   - 可使用 EAS Build 云端构建避免本地环境配置

---

## 🛠️ 技术支持

如有问题，请参考以下文档：
- `README.md` - 项目介绍和架构说明
- `QUICK_START.md` - 快速开始指南
- `DEPLOYMENT_GUIDE.md` - 部署指南

---

**生成时间：** 2026-03-29  
**版本：** 1.0.0  
**项目：** 蒙马商管公司租赁系统
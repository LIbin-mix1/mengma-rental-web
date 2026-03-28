# 🖥️ 蒙马商管公司租赁系统 - 桌面版下载指南

## 📦 版本说明

由于当前构建环境限制（Linux 系统），无法直接生成 Windows (.exe) 和 macOS (.dmg) 安装包。但您可以通过以下方式使用系统：

---

## ✅ 方案一：Web 版本（推荐 - 立即可用）

**无需安装，直接在浏览器中使用！**

### 访问方式：
1. 打开 `web-demo.html` 文件
2. 或使用任意现代浏览器（Chrome、Edge、Safari、Firefox）打开
3. 系统功能完整，体验流畅

### 优势：
- ✅ 跨平台：Windows、Mac、Linux 均可使用
- ✅ 无需安装：打开即用
- ✅ 自动更新：始终使用最新版本
- ✅ 数据同步：与移动端数据实时同步

---

## 🔧 方案二：自行构建桌面版（适合技术人员）

如果您需要独立的桌面应用程序，可以按照以下步骤自行构建：

### Windows 系统构建步骤：

```bash
# 1. 安装 Node.js (v16+)
# 下载地址：https://nodejs.org/

# 2. 克隆项目并安装依赖
npm install

# 3. 构建 Web 版本
npx expo export -p web

# 4. 安装 Electron 构建工具
npm install electron electron-builder --save-dev

# 5. 构建 Windows 安装包
npx electron-builder --win

# 输出位置：dist/electron/蒙马商管公司租赁系统 Setup.exe
```

### macOS 系统构建步骤：

```bash
# 1. 安装 Node.js (v16+)
# 下载地址：https://nodejs.org/

# 2. 克隆项目并安装依赖
npm install

# 3. 构建 Web 版本
npx expo export -p web

# 4. 安装 Electron 构建工具
npm install electron electron-builder --save-dev

# 5. 构建 macOS 安装包
npx electron-builder --mac

# 输出位置：dist/electron/蒙马商管公司租赁系统.dmg
```

### 所需配置文件（已包含在项目中）：
- `main.js` - Electron 主进程文件
- `electron-builder.json` - 打包配置文件
- `package.json` - 项目配置（含构建脚本）

---

## 🌐 方案三：部署为在线 Web 应用

您可以将系统部署到服务器，通过网址访问：

### 推荐部署平台：
- **Vercel** (免费): https://vercel.com
- **Netlify** (免费): https://netlify.com
- **GitHub Pages** (免费): https://pages.github.com

### 部署步骤（以 Vercel 为例）：
1. 访问 vercel.com 并注册账号
2. 连接 GitHub 仓库或上传项目文件
3. 自动部署，获得专属域名
4. 分享链接给团队成员使用

---

## 📱 移动端版本

如需手机 App 版本，可使用 EAS Build 服务：

```bash
# Android APK
npm run build:android

# iOS IPA
npm run build:ios
```

详细指南请参考：`DEPLOYMENT_GUIDE.md`

---

## 💡 技术支持

如有问题，请联系：
- 📧 Email: support@shangguan.com
- 📞 电话：400-XXX-XXXX

---

**最后更新：** 2024 年 1 月
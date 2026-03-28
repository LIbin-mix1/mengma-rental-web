# 🚀 蒙马商管公司租赁系统 - GitHub Pages 部署完整指南

本指南将帮助你将 React Native + Expo 项目部署到 GitHub Pages，实现纯 Web 版本线上访问。

---

## 📋 前置准备

### 1. 确保你已拥有
- ✅ GitHub 账号（https://github.com）
- ✅ 本地已安装 Node.js 和 npm
- ✅ 项目代码已在本地运行正常

### 2. 检查项目结构
确保项目根目录包含：
```
package.json          # 项目配置
App.js               # 主入口
src/                 # 源代码
dist/                # Web 构建输出（自动生成）
scripts/
  └─ deploy-github-pages.sh  # 部署脚本
```

---

## 🎯 第一步：创建 GitHub 仓库

### 1.1 登录 GitHub
访问 https://github.com 并登录你的账号

### 1.2 新建仓库
1. 点击右上角 **+** → **New repository**
2. 填写信息：
   - **Repository name**: `mengma-rental-web`
   - **Description**: 蒙马商管公司租赁系统 - Web 版
   - **Visibility**: ✅ Public（公开）
   - ❌ 不要勾选 "Initialize this repository with a README"
3. 点击 **Create repository**

### 1.3 记录仓库地址
创建成功后，复制仓库地址（后续会用到）：
```
https://github.com/<你的用户名>/mengma-rental-web.git
```

---

## 🔧 第二步：配置部署脚本

### 2.1 编辑部署脚本
打开项目中的 `scripts/deploy-github-pages.sh` 文件，找到第 8 行：

```bash
GITHUB_USER=""  # 请替换为你的 GitHub 用户名
```

将你的 GitHub 用户名填入引号中，例如：
```bash
GITHUB_USER="zhangsan"  # 如果你的 GitHub 用户名是 zhangsan
```

### 2.2 保存文件

---

## 📦 第三步：执行一键部署

### 3.1 打开终端
在项目根目录打开终端（命令行）

### 3.2 运行部署脚本
```bash
./scripts/deploy-github-pages.sh
```

脚本会自动完成以下操作：
1. ✅ 清理并重新构建 Web 版本（`npx expo export -p web --clear`）
2. ✅ 在 `dist/` 目录初始化 Git 仓库
3. ✅ 创建 `gh-pages` 分支
4. ✅ 提交所有静态文件
5. ✅ 推送到 GitHub 远程仓库

### 3.3 首次推送需要认证
如果是第一次推送，系统会提示输入 GitHub 凭证：
- **Username**: 你的 GitHub 用户名
- **Password**: 使用 **Personal Access Token**（不是登录密码）

#### 如何获取 Personal Access Token：
1. 访问 https://github.com/settings/tokens
2. 点击 **Generate new token (classic)**
3. 填写 Note（如：Deploy Script）
4. 勾选权限：✅ `repo`（全选）
5. 点击 **Generate token**
6. **立即复制生成的 Token**（只显示一次！）
7. 在终端粘贴 Token 作为密码

---

## ⚙️ 第四步：开启 GitHub Pages 服务

### 4.1 进入仓库设置
1. 访问你的仓库页面：`https://github.com/<你的用户名>/mengma-rental-web`
2. 点击顶部导航栏的 **Settings**

### 4.2 配置 Pages
1. 在左侧菜单找到并点击 **Pages**
2. 在 **Build and deployment** 区域：
   - **Source**: 选择 `Deploy from a branch`
   - **Branch**: 
     - 左侧下拉框选择：`gh-pages`
     - 右侧下拉框选择：`(root)`
3. 点击 **Save**

### 4.3 等待部署
保存后，GitHub 会自动构建你的站点：
- ⏱️ 通常需要 1-2 分钟
- 🔄 刷新页面查看状态
- ✅ 成功后顶部会显示绿色提示：

```
Your site is published at https://<你的用户名>.github.io/mengma-rental-web/
```

---

## 🌐 第五步：访问线上版本

### 5.1 获取公网地址
你的线上地址格式为：
```
https://<你的用户名>.github.io/mengma-rental-web/
```

例如：
```
https://zhangsan.github.io/mengma-rental-web/
```

### 5.2 在浏览器中测试
1. 打开电脑浏览器（推荐 Chrome、Edge、Firefox）
2. 访问上述地址
3. 测试功能：
   - ✅ 登录/注册
   - ✅ 房源管理
   - ✅ 租户管理
   - ✅ 用户管理
   - ✅ 权限控制

---

## 🔄 第六步：后续更新部署

当代码修改后，重新部署非常简单：

### 方式一：使用部署脚本（推荐）
```bash
./scripts/deploy-github-pages.sh
```

脚本会自动：
- 重新构建 Web 版本
- 提交新更改到 `gh-pages` 分支
- 自动推送到 GitHub

### 方式二：手动更新
```bash
# 1. 重新构建
npx expo export -p web --clear

# 2. 进入 dist 目录
cd dist

# 3. 提交并推送
git add .
git commit -m "chore: update web build"
git push origin gh-pages
```

GitHub Pages 会在 1-2 分钟内自动更新线上版本。

---

## 🛠️ 常见问题与解决方案

### Q1: 推送时提示 "Permission denied"
**原因**: Git 远程仓库地址错误或权限不足

**解决**:
```bash
cd dist
git remote -v  # 查看当前远程地址
git remote set-url origin https://github.com/<你的用户名>/mengma-rental-web.git
git push -u origin gh-pages --force
```

### Q2: Pages 显示 "Failed to build"
**原因**: `gh-pages` 分支缺少 `index.html` 文件

**解决**:
1. 检查 `dist/` 目录是否包含 `index.html`
2. 重新运行部署脚本
3. 确认推送成功

### Q3: 访问页面显示空白或 404
**原因**: GitHub Pages 尚未完成构建

**解决**:
- 等待 2-5 分钟
- 刷新页面
- 检查 Pages 设置是否指向 `gh-pages` 分支

### Q4: 路由跳转后刷新页面 404
**原因**: GitHub Pages 是静态托管，不支持前端路由的 history 模式

**解决**: Expo Web 默认使用 hash 路由（URL 带 `#`），不会出现此问题。如果仍有问题，检查 `app.json` 配置。

### Q5: Firebase 连接失败
**原因**: CORS 限制或 Firebase 配置问题

**解决**:
1. 访问 Firebase Console → Authentication → Settings
2. 在 **Authorized domains** 中添加：
   ```
   <你的用户名>.github.io
   ```
3. 保存后等待几分钟生效

---

## 📊 项目结构说明

部署后的文件结构：
```
mengma-rental-web (GitHub 仓库)
├─ main 分支          # 源代码（可选推送）
│  ├─ App.js
│  ├─ src/
│  ├─ package.json
│  └─ ...
│
└─ gh-pages 分支      # 静态网站（GitHub Pages 读取此分支）
   ├─ index.html      # 入口文件
   ├─ favicon.ico
   ├─ metadata.json
   └─ _expo/          # 编译后的 JS/CSS/资源
      └─ static/
         ├─ js/
         └─ css/
```

**重要**: GitHub Pages 只读取 `gh-pages` 分支的内容，`main` 分支仅用于存储源代码。

---

## 🔒 安全建议

### 1. Firebase 规则配置
确保 Firestore 数据库规则正确限制访问：
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 仅允许认证用户读写
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 2. 环境变量
不要在代码中硬编码敏感信息（API Key、Secret 等）。本项目使用 Firebase 客户端 SDK，密钥已在前端暴露，需依靠 Firebase Security Rules 保护数据。

### 3. HTTPS 强制
GitHub Pages 默认启用 HTTPS，无需额外配置。

---

## 📈 性能优化建议

### 1. 启用 Gzip 压缩
GitHub Pages 自动启用 Gzip，无需配置。

### 2. CDN 加速
GitHub Pages 自带全球 CDN，访问速度优秀。

### 3. 缓存策略
静态资源文件名包含哈希值（如 `AppEntry-cb1a1914e9b710a64b2a0601cb9b6b89.js`），浏览器会自动缓存。

---

## 🎉 完成！

现在你已经成功将蒙马商管公司租赁系统部署到 GitHub Pages！

**线上地址**: `https://<你的用户名>.github.io/mengma-rental-web/`

可以随时分享给团队成员或客户使用。

---

## 📞 技术支持

如遇问题，请检查：
1. ✅ 部署脚本中的 `GITHUB_USER` 是否正确
2. ✅ GitHub Pages 是否指向 `gh-pages` 分支
3. ✅ Firebase Authorized domains 是否已添加
4. ✅ 浏览器控制台是否有报错信息

祝你部署顺利！🚀
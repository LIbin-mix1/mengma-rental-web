# 🚀 蒙马商管公司租赁系统 - Web 版本快速部署指南

## ✅ Web 静态包已生成成功

你的 Web 版本已成功构建，输出位置：
```
/root/glkgAQKpQUax26mbWw4D/dist/
```

**构建文件列表：**
- `index.html` - 入口文件
- `favicon.ico` - 网站图标
- `metadata.json` - 元数据
- `_expo/static/js/web/` - 编译后的 JavaScript 资源

---

## 🎯 立即部署到 GitHub Pages（只需 3 步）

### 第 1 步：创建 GitHub 仓库（2 分钟）

1. 访问 https://github.com/new
2. 填写信息：
   - **Repository name**: `mengma-rental-web`
   - **Description**: 蒙马商管公司租赁系统 - Web 版
   - **Visibility**: ✅ Public（公开）或 Private（私有）均可
   - ❌ **不要勾选** "Initialize this repository with a README"
3. 点击 **Create repository**

### 第 2 步：配置并运行部署脚本（1 分钟）

打开终端，在项目根目录执行以下命令：

```bash
# 1. 编辑部署脚本，填入你的 GitHub 用户名
nano scripts/deploy-github-pages.sh

# 找到第 8 行，将 GITHUB_USER="" 改为：
# GITHUB_USER="你的 GitHub 用户名"
# 保存退出：Ctrl+O → Enter → Ctrl+X

# 2. 赋予脚本执行权限
chmod +x scripts/deploy-github-pages.sh

# 3. 运行部署脚本
./scripts/deploy-github-pages.sh
```

**首次推送时需要认证：**
- **Username**: 你的 GitHub 用户名
- **Password**: 使用 [Personal Access Token](https://github.com/settings/tokens)（不是登录密码）

#### 🔑 如何获取 Personal Access Token：
1. 访问 https://github.com/settings/tokens
2. 点击 **Generate new token (classic)**
3. Note 填写：`Deploy Script`
4. 勾选权限：✅ `repo`（全选）
5. 点击 **Generate token**
6. **立即复制 Token**（只显示一次！）
7. 在终端粘贴作为密码

### 第 3 步：开启 GitHub Pages 服务（1 分钟）

1. 访问你的仓库：`https://github.com/<你的用户名>/mengma-rental-web`
2. 点击顶部 **Settings** → 左侧 **Pages**
3. **Build and deployment** 区域：
   - **Source**: `Deploy from a branch`
   - **Branch**: 左侧选 `gh-pages`，右侧选 `(root)`
4. 点击 **Save**

⏱️ 等待 1-2 分钟，页面顶部会显示：
```
Your site is published at https://<你的用户名>.github.io/mengma-rental-web/
```

---

## 🌐 访问线上版本

部署成功后，你的线上地址为：
```
https://<你的用户名>.github.io/mengma-rental-web/
```

**功能测试清单：**
- ✅ 用户登录/注册
- ✅ 房源管理（CRUD）
- ✅ 租户管理（CRUD）
- ✅ 用户管理（管理员权限）
- ✅ 权限控制
- ✅ 数据同步（Firebase）

---

## 🔄 后续更新代码

当代码修改后，重新部署非常简单：

```bash
# 方式一：一键部署（推荐）
./scripts/deploy-github-pages.sh

# 方式二：手动更新
npx expo export -p web --clear
cd dist
git add .
git commit -m "chore: update web build"
git push origin gh-pages
```

GitHub Pages 会在 1-2 分钟内自动更新。

---

## 📥 离线使用（可选）

如需离线使用，可将 `dist/` 目录打包分享：

```bash
# 压缩 dist 目录
zip -r dist.zip dist/

# 用户下载后解压，双击 index.html 即可在浏览器中运行
```

---

## 🔒 Firebase 安全配置

确保在 Firebase Console 中添加授权域名：

1. 访问 https://console.firebase.google.com/
2. 进入你的项目 → **Authentication** → **Settings**
3. 在 **Authorized domains** 中添加：
   ```
   <你的用户名>.github.io
   ```
4. 保存后等待几分钟生效

---

## 📞 常见问题

### Q: 推送时提示 "Permission denied"
```bash
cd dist
git remote set-url origin https://github.com/<你的用户名>/mengma-rental-web.git
git push -u origin gh-pages --force
```

### Q: Pages 显示空白或 404
- 等待 2-5 分钟让 GitHub 完成构建
- 检查 Pages 设置是否指向 `gh-pages` 分支
- 查看浏览器控制台是否有报错

### Q: Firebase 连接失败
- 确保已在 Firebase Console 添加授权域名
- 检查 `src/config/firebase.js` 配置是否正确

---

## 🎉 完成！

现在你已经成功将蒙马商管公司租赁系统部署到 GitHub Pages！

**线上地址**: `https://<你的用户名>.github.io/mengma-rental-web/`

可以随时分享给团队成员或客户使用。

祝你使用愉快！🚀
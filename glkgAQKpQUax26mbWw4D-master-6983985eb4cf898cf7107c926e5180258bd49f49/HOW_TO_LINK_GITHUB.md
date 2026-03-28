# 🔗 如何链接到 GitHub - 蒙马商管公司租赁系统 Web 部署指南

## ✅ Web 版本已生成成功！

你的 Web 静态包已在 `dist/` 目录中生成完成。现在只需按照以下步骤即可链接到 GitHub 并实现线上访问。

---

## 📋 完整部署流程（5 分钟完成）

### 步骤 1：创建 GitHub 仓库

1. 打开浏览器访问：https://github.com/new
2. 填写仓库信息：
   - **Repository name**: `mengma-rental-web`
   - **Description**（可选）: 蒙马商管公司租赁系统 - Web 版
   - **Visibility**: 选择 Public（公开）或 Private（私有）
   - ⚠️ **不要勾选** "Initialize this repository with a README"、"Add .gitignore"、"Choose a license"
3. 点击 **Create repository**

### 步骤 2：配置部署脚本

打开终端，在项目根目录执行：

```bash
# 编辑部署脚本
nano scripts/deploy-github-pages.sh
```

找到第 8 行：
```bash
GITHUB_USER=""  # 请替换为你的 GitHub 用户名
```

将你的 GitHub 用户名填入引号中，例如：
```bash
GITHUB_USER="zhangsan"  # 如果你的 GitHub 用户名是 zhangsan
```

保存退出：按 `Ctrl+O` → `Enter` → `Ctrl+X`

### 步骤 3：赋予脚本执行权限

```bash
chmod +x scripts/deploy-github-pages.sh
```

### 步骤 4：运行部署脚本

```bash
./scripts/deploy-github-pages.sh
```

**首次推送时需要 GitHub 认证：**
- **Username**: 你的 GitHub 用户名
- **Password**: 使用 **Personal Access Token**（不是登录密码）

#### 🔑 获取 Personal Access Token 的方法：

1. 访问：https://github.com/settings/tokens
2. 点击 **Generate new token (classic)**
3. 填写 Note：`Deploy Script`
4. 勾选权限：✅ `repo`（全选）
5. 点击 **Generate token**
6. **立即复制生成的 Token**（只显示一次！）
7. 在终端粘贴 Token 作为密码

### 步骤 5：开启 GitHub Pages 服务

1. 访问你的仓库：`https://github.com/<你的用户名>/mengma-rental-web`
2. 点击顶部导航栏的 **Settings**
3. 在左侧菜单找到并点击 **Pages**
4. 在 **Build and deployment** 区域：
   - **Source**: 选择 `Deploy from a branch`
   - **Branch**: 
     - 左侧下拉框选择：`gh-pages`
     - 右侧下拉框选择：`(root)`
5. 点击 **Save**

⏱️ 等待 1-2 分钟，刷新页面，顶部会显示绿色提示：
```
Your site is published at https://<你的用户名>.github.io/mengma-rental-web/
```

---

## 🌐 访问你的线上网站

部署成功后，你的线上地址为：
```
https://<你的用户名>.github.io/mengma-rental-web/
```

例如，如果你的 GitHub 用户名是 `zhangsan`，则地址为：
```
https://zhangsan.github.io/mengma-rental-web/
```

**可以在任何设备的浏览器中访问：**
- 💻 电脑浏览器（Chrome、Edge、Firefox、Safari）
- 📱 手机浏览器（扫码即可访问）
- 📲 平板浏览器

---

## 🔄 后续代码更新

当你修改了代码后，重新部署非常简单：

```bash
# 一键重新部署
./scripts/deploy-github-pages.sh
```

脚本会自动：
1. 重新构建 Web 版本
2. 提交新更改到 `gh-pages` 分支
3. 推送到 GitHub

GitHub Pages 会在 1-2 分钟内自动更新线上版本。

---

## 🔒 Firebase 安全配置（重要）

为了让 Web 版本能正常连接 Firebase，需要在 Firebase Console 中添加授权域名：

1. 访问：https://console.firebase.google.com/
2. 进入你的项目
3. 点击左侧 **Authentication** → **Settings**
4. 在 **Authorized domains** 区域点击 **Add domain**
5. 添加：
   ```
   <你的用户名>.github.io
   ```
6. 点击 **Save**

等待几分钟后，Firebase 即可正常连接。

---

## 📥 离线使用（可选）

如需离线使用或分享给没有网络的用户：

```bash
# 压缩 dist 目录
zip -r dist.zip dist/
```

用户下载后：
1. 解压 `dist.zip`
2. 双击 `index.html`
3. 在电脑浏览器中即可离线使用

---

## 📞 常见问题

### Q1: 推送时提示 "Permission denied" 或 "Authentication failed"
**解决**：
```bash
cd dist
git remote set-url origin https://github.com/<你的用户名>/mengma-rental-web.git
git push -u origin gh-pages --force
```

### Q2: Pages 显示空白或 404 错误
**解决**：
- 等待 2-5 分钟让 GitHub 完成构建
- 检查 Pages 设置是否指向 `gh-pages` 分支
- 查看浏览器控制台（F12）是否有报错

### Q3: Firebase 连接失败，提示 "Unauthorized domain"
**解决**：
- 确保已在 Firebase Console 添加 `<你的用户名>.github.io` 到 Authorized domains
- 等待几分钟后重试

### Q4: 路由跳转后刷新页面 404
**解决**：Expo Web 默认使用 hash 路由，不会出现此问题。如仍有问题，检查 `app.json` 配置。

---

## 🎉 完成！

现在你已经成功将蒙马商管公司租赁系统部署到 GitHub Pages！

**线上地址**: `https://<你的用户名>.github.io/mengma-rental-web/`

可以随时分享给团队成员、客户或合作伙伴使用。

祝你使用愉快！🚀

---

## 📚 相关文档

- `QUICK_DEPLOY.md` - 快速部署指南
- `README_DEPLOYMENT.md` - 完整部署文档
- `GITHUB_PAGES_GUIDE.md` - GitHub Pages 详细说明
- `scripts/deploy-github-pages.sh` - 一键部署脚本
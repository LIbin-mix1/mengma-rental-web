# 🚀 立即部署到 GitHub - 蒙马商管公司租赁系统 Web 版

## ✅ 你的 Web 版本已准备就绪！

Web 静态包已生成在 `dist/` 目录中，现在只需 **3 个简单步骤** 即可部署到 GitHub Pages，实现线上访问。

---

## 📋 第一步：创建 GitHub 仓库（2 分钟）

### 1.1 登录 GitHub
访问 https://github.com 并登录你的账号

### 1.2 新建仓库
1. 点击右上角 **+** → **New repository**
2. 填写信息：
   - **Repository name**: `mengma-rental-web`
   - **Description**: 蒙马商管公司租赁系统 - Web 版
   - **Visibility**: ✅ Public（公开）或 Private（私有）均可
   - ❌ **不要勾选** "Initialize this repository with a README"
3. 点击 **Create repository**

### 1.3 复制仓库地址
创建成功后，复制仓库地址（格式如下）：
```
https://github.com/<你的用户名>/mengma-rental-web.git
```

---

## 🔧 第二步：推送 Web 包到 GitHub（3 分钟）

### 方式 A：使用一键脚本（推荐）

#### 1. 编辑部署脚本
打开项目中的 `scripts/deploy-github-pages.sh` 文件，找到第 8 行：

```bash
GITHUB_USER=""  # 请替换为你的 GitHub 用户名
```

将你的 GitHub 用户名填入，例如：
```bash
GITHUB_USER="zhangsan"
```

#### 2. 运行脚本
在项目根目录打开终端，执行：
```bash
./scripts/deploy-github-pages.sh
```

脚本会自动完成：
- ✅ 重新构建 Web 版本
- ✅ 初始化 Git 仓库
- ✅ 推送到 `gh-pages` 分支

---

### 方式 B：手动推送（适合首次操作）

```bash
# 1. 进入 dist 目录
cd dist

# 2. 初始化 Git
git init

# 3. 添加所有文件
git add .

# 4. 提交
git commit -m "initial web export"

# 5. 创建 main 分支
git branch -M main

# 6. 添加远程仓库（替换为你的用户名）
git remote add origin https://github.com/<你的用户名>/mengma-rental-web.git

# 7. 推送
git push -u origin main
```

### 🔑 首次推送需要 GitHub Token

如果提示输入密码，请使用 **Personal Access Token**：

1. 访问 https://github.com/settings/tokens
2. 点击 **Generate new token (classic)**
3. Note: `Deploy Token`
4. 勾选权限：✅ `repo`（全选）
5. 点击 **Generate token**
6. **立即复制 Token**（只显示一次！）
7. 在终端粘贴作为密码

---

## ⚙️ 第三步：开启 GitHub Pages 服务（1 分钟）

### 3.1 进入仓库设置
1. 访问你的仓库：`https://github.com/<你的用户名>/mengma-rental-web`
2. 点击顶部导航栏的 **Settings**

### 3.2 配置 Pages
1. 在左侧菜单点击 **Pages**
2. 在 **Build and deployment** 区域：
   - **Source**: 选择 `Deploy from a branch`
   - **Branch**: 
     - 左侧选择：`main`（或 `gh-pages`，取决于你用的部署方式）
     - 右侧选择：`(root)`
3. 点击 **Save**

### 3.3 等待部署
- ⏱️ 通常需要 1-2 分钟
- 🔄 刷新页面查看状态
- ✅ 成功后会显示：
```
Your site is published at https://<你的用户名>.github.io/mengma-rental-web/
```

---

## 🌐 完成！你的线上地址

```
https://<你的用户名>.github.io/mengma-rental-web/
```

例如：
```
https://zhangsan.github.io/mengma-rental-web/
```

现在你可以：
- ✅ 在电脑浏览器访问
- ✅ 在手机浏览器访问
- ✅ 分享给团队成员或客户
- ✅ 扫码即开即用

---

## 🔄 后续更新

代码修改后，只需重新运行：
```bash
./scripts/deploy-github-pages.sh
```

GitHub Pages 会在 1-2 分钟内自动更新。

---

## ⚠️ Firebase 配置提醒

如果部署后无法连接 Firebase，请添加授权域名：

1. 访问 https://console.firebase.google.com/
2. 选择你的项目 → Authentication → Settings
3. 在 **Authorized domains** 中添加：
   ```
   <你的用户名>.github.io
   ```
4. 保存后等待几分钟生效

---

## 📚 相关文档

| 文档 | 说明 |
|------|------|
| `📖完整部署指南.md` | 详细部署教程 |
| `GITHUB_PAGES_GUIDE.md` | GitHub Pages 完整说明 |
| `QUICK_DEPLOY.md` | 快速部署指南 |
| `scripts/deploy-github-pages.sh` | 一键部署脚本 |

---

## 🎉 恭喜！

你已经成功将蒙马商管公司租赁系统部署到 GitHub Pages！

**线上地址**: `https://<你的用户名>.github.io/mengma-rental-web/`

随时可以开始使用！🚀
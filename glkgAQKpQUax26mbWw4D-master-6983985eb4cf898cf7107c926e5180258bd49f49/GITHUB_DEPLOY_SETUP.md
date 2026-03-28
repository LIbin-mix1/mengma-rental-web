# 🚀 蒙马商管公司租赁系统 - GitHub Pages 一键部署指南

## ✅ Web 版本已构建完成！

你的 Web 静态包已生成在 `dist/` 目录中。现在只需 3 步即可部署到 GitHub Pages，实现线上访问。

---

## 📋 第一步：创建 GitHub 仓库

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

### 1.3 记录你的 GitHub 用户名
创建成功后，你的仓库地址格式为：
```
https://github.com/<你的用户名>/mengma-rental-web.git
```

例如：如果你的 GitHub 用户名是 `zhangsan`，则仓库地址为：
```
https://github.com/zhangsan/mengma-rental-web.git
```

---

## 🔧 第二步：配置部署脚本

### 2.1 打开部署脚本
打开项目中的 `scripts/deploy-github-pages.sh` 文件

### 2.2 修改 GitHub 用户名
找到第 8 行：
```bash
GITHUB_USER=""  # 请替换为你的 GitHub 用户名
```

将你的 GitHub 用户名填入引号中，例如：
```bash
GITHUB_USER="zhangsan"  # 替换为你的实际用户名
```

### 2.3 保存文件

---

## 📤 第三步：执行一键部署

### 3.1 打开终端
在项目根目录打开终端（命令行）

### 3.2 运行部署脚本
```bash
chmod +x scripts/deploy-github-pages.sh
./scripts/deploy-github-pages.sh
```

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
- ⏱️ 通常需要 1-2 分钟
- 🔄 刷新页面查看状态
- ✅ 成功后顶部会显示绿色提示：

```
Your site is published at https://<你的用户名>.github.io/mengma-rental-web/
```

---

## 🌐 第五步：访问线上版本

### 你的线上地址格式为：
```
https://<你的用户名>.github.io/mengma-rental-web/
```

例如：
```
https://zhangsan.github.io/mengma-rental-web/
```

### 测试功能：
1. 打开电脑浏览器（推荐 Chrome、Edge、Firefox）
2. 访问上述地址
3. 测试所有功能：
   - ✅ 登录/注册
   - ✅ 房源管理
   - ✅ 租户管理
   - ✅ 用户管理
   - ✅ 权限控制

---

## 🔄 后续更新部署

当代码修改后，重新部署非常简单：

```bash
./scripts/deploy-github-pages.sh
```

脚本会自动：
- 重新构建 Web 版本
- 提交新更改到 `gh-pages` 分支
- 自动推送到 GitHub

GitHub Pages 会在 1-2 分钟内自动更新线上版本。

---

## 🛠️ 常见问题

### Q1: 推送时提示 "Permission denied"
**解决**:
```bash
cd dist
git remote set-url origin https://github.com/<你的用户名>/mengma-rental-web.git
git push -u origin gh-pages --force
```

### Q2: Firebase 连接失败
**解决**:
1. 访问 Firebase Console → Authentication → Settings
2. 在 **Authorized domains** 中添加：
   ```
   <你的用户名>.github.io
   ```
3. 保存后等待几分钟生效

### Q3: 访问页面显示空白或 404
**解决**:
- 等待 2-5 分钟（GitHub Pages 正在构建）
- 刷新页面
- 检查 Pages 设置是否指向 `gh-pages` 分支

---

## 📞 需要帮助？

如遇问题，请检查：
1. ✅ 部署脚本中的 `GITHUB_USER` 是否正确
2. ✅ GitHub Pages 是否指向 `gh-pages` 分支
3. ✅ Firebase Authorized domains 是否已添加
4. ✅ 浏览器控制台是否有报错信息

祝你部署顺利！🚀
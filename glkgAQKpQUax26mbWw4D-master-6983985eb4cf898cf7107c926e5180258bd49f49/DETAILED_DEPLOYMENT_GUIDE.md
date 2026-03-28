# 🚀 蒙马商管公司租赁系统 - 超详细部署指南

本指南将**一步一步**带你完成从本地代码到线上可访问网站的全过程，每个步骤都有详细说明。

---

## 📋 目录

1. [前置准备](#前置准备)
2. [第一步：创建 GitHub 仓库](#第一步创建-github-仓库)
3. [第二步：配置部署脚本](#第二步配置部署脚本)
4. [第三步：获取 GitHub Token](#第三步获取-github-token)
5. [第四步：执行一键部署](#第四步执行一键部署)
6. [第五步：开启 GitHub Pages 服务](#第五步开启-github-pages-服务)
7. [第六步：验证线上访问](#第六步验证线上访问)
8. [第七步：后续更新部署](#第七步后续更新部署)
9. [常见问题解决](#常见问题解决)

---

## 🛠️ 前置准备

### 检查清单

在开始之前，请确认你已完成以下准备：

#### 1. GitHub 账号
- [ ] 已注册 GitHub 账号
- [ ] 能够正常登录 https://github.com

#### 2. 本地环境
打开终端（命令行），依次执行以下命令检查环境：

```bash
# 检查 Node.js 是否安装
node --version
```
应显示版本号，如 `v18.17.0` 或更高

```bash
# 检查 npm 是否安装
npm --version
```
应显示版本号，如 `9.6.7` 或更高

```bash
# 检查 Git 是否安装
git --version
```
应显示版本号，如 `git version 2.39.0`

#### 3. 项目代码
- [ ] 项目代码已在本地运行正常
- [ ] 当前位于项目根目录

如果以上有任何一项不满足，请先完成相应安装。

---

## 🎯 第一步：创建 GitHub 仓库

### 1.1 登录 GitHub

1. 打开浏览器，访问 https://github.com
2. 点击右上角 **Sign in**
3. 输入你的用户名/邮箱和密码，登录账号

### 1.2 新建仓库

1. 登录成功后，在页面右上角找到 **+** 图标
2. 点击 **+**，在下拉菜单中选择 **New repository**

### 1.3 填写仓库信息

在新建仓库页面，按以下内容填写：

| 字段 | 填写内容 | 说明 |
|------|----------|------|
| **Repository name** | `mengma-rental-web` | 仓库名称（必须准确） |
| **Description** | 蒙马商管公司租赁系统 - Web 版 | 仓库描述（可选） |
| **Visibility** | ✅ Public | 选择公开仓库（圆圈选 Public） |
| **Initialize this repository** | ❌ 不勾选 | 不要勾选任何初始化选项 |

填写完成后，页面底部会有一个绿色按钮：

### 1.4 创建仓库

点击 **Create repository** 按钮

### 1.5 记录仓库地址

创建成功后，你会看到类似这样的页面，顶部显示仓库地址：

```
https://github.com/<你的用户名>/mengma-rental-web
```

**重要操作：**
1. 复制这个地址（去掉 `.git` 也可以，后续脚本会自动处理）
2. 或者记住你的 GitHub 用户名（地址中 `/` 后面的第一部分）

例如，如果你的地址是：
```
https://github.com/zhangsan/mengma-rental-web
```
那么你的 GitHub 用户名就是 `zhangsan`

---

## 🔧 第二步：配置部署脚本

### 2.1 打开部署脚本文件

在项目根目录找到文件：
```
scripts/deploy-github-pages.sh
```

用文本编辑器打开它（VSCode、Notepad++、记事本都可以）

### 2.2 找到配置行

在文件中找到第 8 行左右，你会看到：

```bash
GITHUB_USER=""  # 请替换为你的 GitHub 用户名
```

### 2.3 填入你的用户名

将你的 GitHub 用户名填入引号中。

**示例：** 如果你的 GitHub 用户名是 `zhangsan`，则修改为：

```bash
GITHUB_USER="zhangsan"  # 请替换为你的 GitHub 用户名
```

**注意：**
- 只改引号内的内容
- 不要删除引号
- 不要有空格（如 `" zhangsan "` 是错误的）

### 2.4 保存文件

按 `Ctrl + S` (Windows) 或 `Cmd + S` (Mac) 保存文件

---

## 🔑 第三步：获取 GitHub Token

GitHub 不允许直接使用登录密码进行 Git 推送，需要使用 Personal Access Token。

### 3.1 访问 Token 设置页面

1. 打开浏览器
2. 访问：https://github.com/settings/tokens
3. 如果提示登录，请先登录

### 3.2 生成新 Token

1. 点击 **Generate new token** 按钮
2. 在下拉菜单中选择 **Generate new token (classic)**

### 3.3 填写 Token 信息

在新页面中填写：

| 字段 | 填写内容 |
|------|----------|
| **Note** | `Deploy Script`（或其他你容易识别的名称） |
| **Expiration** | 选择 `No expiration`（永不过期）或选择一个期限 |

### 3.4 设置权限

向下滚动到 **Select scopes** 区域：

1. 勾选 **`repo`** 复选框（全选所有子项）
   - ✅ repo
   - ✅ repo:status
   - ✅ repo_deployment
   - ✅ public_repo
   - ✅ repo:invite
   - ✅ security_events

2. 其他权限不需要勾选

### 3.5 生成 Token

滚动到页面最底部，点击绿色按钮：

**Generate token**

### 3.6 复制 Token

页面会刷新，显示生成的 Token，格式类似：

```
ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**⚠️ 重要警告：**
- **立即复制这个 Token！**
- Token 只会显示这一次，关闭页面后无法再查看
- 如果丢失，只能重新生成一个新的

### 3.7 安全保存 Token

将复制的 Token 保存到安全的地方（如密码管理器），后续部署时会用到。

---

## 📦 第四步：执行一键部署

### 4.1 打开终端

在项目根目录打开终端/命令行工具：

**Windows 用户：**
- 在项目文件夹空白处，按住 `Shift` + 右键
- 选择 "在此处打开 PowerShell 窗口" 或 "在终端中打开"

**Mac 用户：**
- 打开 Terminal
- 使用 `cd` 命令进入项目目录，如：
  ```bash
  cd /Users/你的用户名/Projects/mengma-rental
  ```

### 4.2 运行部署脚本

在终端中输入以下命令并回车：

```bash
./scripts/deploy-github-pages.sh
```

**Windows PowerShell 用户**如果提示权限问题，使用：
```bash
bash scripts/deploy-github-pages.sh
```

### 4.3 等待构建完成

脚本会自动执行以下步骤，你会在终端看到进度：

```
🔨 正在清理并构建 Web 版本...
✅ Web 构建完成

📁 正在初始化 dist 目录的 Git 仓库...
✅ Git 仓库初始化完成

🌿 正在创建 gh-pages 分支...
✅ 分支创建完成

📤 正在推送到 GitHub...
```

### 4.4 首次推送需要认证

如果是第一次推送，终端会提示输入凭证：

```
Username for 'https://github.com': 
```

**操作步骤：**

1. **输入用户名**：输入你的 GitHub 用户名，回车
   
2. **输入密码**：当提示 `Password for 'https://用户名@github.com':` 时
   - **不要输入你的 GitHub 登录密码！**
   - **粘贴你在第三步复制的 Token**
   - 粘贴时终端不会显示任何字符（这是正常的）
   - 粘贴完成后回车

### 4.5 等待推送完成

认证成功后，脚本会继续执行：

```
Enumerating objects: 15, done.
Counting objects: 100% (15/15), done.
Delta compression using up to 8 threads.
Compressing objects: 100% (12/12), done.
Writing objects: 100% (15/15), 1.23 MiB | 2.45 MiB/s, done.
Total 15 (delta 3), reused 0 (delta 0), pack-reused 0
remote: Resolving deltas: 100% (3/3), done.
To https://github.com/zhangsan/mengma-rental-web.git
 * [new branch]      gh-pages -> gh-pages
Branch 'gh-pages' set up to track remote branch 'gh-pages' from 'origin'.

🎉 部署完成！
```

看到 `🎉 部署完成！` 表示推送成功！

---

## ⚙️ 第五步：开启 GitHub Pages 服务

### 5.1 进入仓库页面

1. 打开浏览器
2. 访问你的仓库：`https://github.com/<你的用户名>/mengma-rental-web`

### 5.2 进入设置

在仓库页面顶部导航栏，找到并点击 **Settings**（齿轮图标）

### 5.3 找到 Pages 设置

在左侧边栏中：
1. 向下滚动
2. 找到 **Code and automation** 部分
3. 点击 **Pages**

### 5.4 配置 Pages 源

在 **Build and deployment** 区域，你会看到两个下拉框：

#### 第一步：选择 Source
- 点击 **Source** 下的下拉框
- 选择：**Deploy from a branch**

#### 第二步：选择 Branch
- **Branch** 左侧下拉框：选择 `gh-pages`
- **Branch** 右侧下拉框：选择 `(root)`

#### 第三步：保存
- 点击 **Save** 按钮

### 5.5 等待部署

保存后，GitHub 会自动开始构建你的站点：

1. 页面顶部会出现一个黄色提示条：
   ```
   Deploying to GitHub Pages...
   ```

2. 等待 1-2 分钟
   - 可以刷新页面查看状态
   - 或者点击顶部的 Actions 标签查看构建进度

3. 构建成功后，黄色提示条会变成绿色：
   ```
   Your site is published at https://<你的用户名>.github.io/mengma-rental-web/
   ```

**⚠️ 如果长时间未成功：**
- 等待最多 5 分钟
- 刷新页面
- 检查 Actions 标签是否有错误信息

---

## 🌐 第六步：验证线上访问

### 6.1 获取你的线上地址

你的网站地址格式固定为：
```
https://<你的用户名>.github.io/mengma-rental-web/
```

**示例：**
- 用户名 `zhangsan` → `https://zhangsan.github.io/mengma-rental-web/`
- 用户名 `liming` → `https://liming.github.io/mengma-rental-web/`

### 6.2 在浏览器中访问

1. 打开电脑浏览器（推荐 Chrome、Edge、Firefox）
2. 在地址栏输入你的网站地址
3. 回车访问

### 6.3 测试功能

访问后，逐一测试以下功能：

#### ✅ 登录功能
- [ ] 输入正确的账号密码
- [ ] 点击登录按钮
- [ ] 成功跳转到首页

#### ✅ 房源管理
- [ ] 查看房源列表
- [ ] 点击房源查看详情
- [ ] 添加新房源
- [ ] 编辑现有房源
- [ ] 删除房源

#### ✅ 租户管理
- [ ] 查看租户列表
- [ ] 添加新租户
- [ ] 编辑租户信息
- [ ] 查看租户详情

#### ✅ 用户管理
- [ ] 查看用户列表
- [ ] 添加新用户
- [ ] 分配权限

#### ✅ 权限控制
- [ ] 不同权限用户看到不同菜单
- [ ] 无权限操作被阻止

### 6.4 检查控制台

按 `F12` 打开浏览器开发者工具：
1. 切换到 **Console** 标签
2. 检查是否有红色错误信息
3. 如果有错误，记录下来并参考"常见问题解决"部分

---

## 🔄 第七步：后续更新部署

当你修改了代码，需要重新部署到线上时，非常简单：

### 方式一：使用部署脚本（推荐）

在项目根目录执行：

```bash
./scripts/deploy-github-pages.sh
```

脚本会自动：
1. ✅ 重新构建 Web 版本
2. ✅ 提交新更改到 `gh-pages` 分支
3. ✅ 自动推送到 GitHub

GitHub Pages 会在 1-2 分钟内自动更新线上版本。

### 方式二：手动更新

如果你想手动控制，可以分步执行：

```bash
# 1. 重新构建 Web 版本
npx expo export -p web --clear

# 2. 进入 dist 目录
cd dist

# 3. 提交更改
git add .
git commit -m "chore: update web build $(date '+%Y-%m-%d %H:%M:%S')"

# 4. 推送到 GitHub
git push origin gh-pages
```

### 验证更新

推送完成后：
1. 等待 1-2 分钟
2. 刷新你的线上地址
3. 按 `Ctrl + F5` 强制刷新浏览器缓存
4. 确认新功能已上线

---

## 🛠️ 常见问题解决

### Q1: 推送时提示 "Permission denied" 或 "Authentication failed"

**症状：**
```
remote: Permission to <用户名>/mengma-rental-web.git denied to <其他用户>.
fatal: unable to access 'https://github.com/...': The requested URL returned error: 403
```

**原因：**
- Git 远程仓库地址错误
- 使用了错误的 Token
- Token 权限不足

**解决方案：**

```bash
# 1. 进入 dist 目录
cd dist

# 2. 查看当前远程地址
git remote -v

# 3. 如果地址不对，重新设置
git remote set-url origin https://github.com/<你的用户名>/mengma-rental-web.git

# 4. 清除保存的旧凭证（Windows）
git credential-manager-core erase

# 5. 重新推送（会提示重新输入 Token）
git push -u origin gh-pages --force
```

---

### Q2: Pages 显示 "Failed to build"

**症状：**
在 Pages 设置页面看到红色提示：
```
Failed to build
```

**原因：**
- `gh-pages` 分支缺少 `index.html` 文件
- 构建过程出错

**解决方案：**

1. **检查 dist 目录内容：**
   ```bash
   cd dist
   ls -la
   ```
   确认有 `index.html` 文件

2. **重新运行部署脚本：**
   ```bash
   cd ..
   ./scripts/deploy-github-pages.sh
   ```

3. **检查推送是否成功：**
   ```bash
   cd dist
   git log --oneline -5
   ```
   应该能看到最近的提交记录

---

### Q3: 访问页面显示空白或 404

**症状：**
打开网址后显示：
- 空白页面
- 404 Not Found
- GitHub 默认 404 页面

**原因：**
- GitHub Pages 尚未完成构建
- Pages 设置未指向正确的分支

**解决方案：**

1. **等待几分钟**
   - GitHub Pages 构建需要时间
   - 通常 1-2 分钟，最长 5 分钟

2. **检查 Pages 设置：**
   - 进入仓库 Settings → Pages
   - 确认 Branch 设置为 `gh-pages` 和 `(root)`

3. **强制刷新浏览器：**
   - Windows: `Ctrl + F5`
   - Mac: `Cmd + Shift + R`

4. **检查 Actions 构建状态：**
   - 进入仓库 → Actions 标签
   - 查看最近的构建是否成功（绿色勾）

---

### Q4: 路由跳转后刷新页面 404

**症状：**
- 首页正常
- 点击导航能跳转
- 但在跳转后的页面刷新，出现 404

**原因：**
GitHub Pages 是静态托管，不支持前端路由的 history 模式。

**解决方案：**

Expo Web 默认使用 hash 路由（URL 带 `#`），不会出现此问题。

如果仍有问题，检查 `app.json` 配置：

```json
{
  "expo": {
    "web": {
      "bundler": "metro",
      "output": "static"
    }
  }
}
```

---

### Q5: Firebase 连接失败

**症状：**
- 页面加载后无法登录
- 控制台显示 Firebase 相关错误
- CORS 错误信息

**原因：**
Firebase 未授权你的域名访问。

**解决方案：**

1. **访问 Firebase Console：**
   https://console.firebase.google.com/

2. **选择你的项目**

3. **进入 Authentication：**
   - 左侧菜单点击 **Authentication**
   - 点击 **Settings** 标签

4. **添加授权域名：**
   - 向下滚动到 **Authorized domains**
   - 点击 **Add domain**
   - 输入：`<你的用户名>.github.io`
   - 例如：`zhangsan.github.io`
   - 点击 **Add**

5. **等待生效：**
   - 通常需要 1-5 分钟
   - 刷新页面重试

---

### Q6: 样式错乱或图片不显示

**症状：**
- 页面能打开但样式混乱
- 图片显示为裂开的图标

**原因：**
- 资源文件路径错误
- 浏览器缓存旧版本

**解决方案：**

1. **强制刷新浏览器：**
   - Windows: `Ctrl + F5`
   - Mac: `Cmd + Shift + R`

2. **清除浏览器缓存：**
   - Chrome: 设置 → 隐私和安全 → 清除浏览数据
   - 选择"缓存的图片和文件"

3. **重新部署：**
   ```bash
   ./scripts/deploy-github-pages.sh
   ```

---

### Q7: 脚本提示 "command not found: npx"

**症状：**
```
command not found: npx
```

**原因：**
Node.js 未安装或未添加到环境变量。

**解决方案：**

1. **安装 Node.js：**
   - 访问：https://nodejs.org/
   - 下载 LTS 版本
   - 安装后重启终端

2. **验证安装：**
   ```bash
   node --version
   npm --version
   ```

3. **重新运行脚本**

---

### Q8: Git 未安装

**症状：**
```
command not found: git
```

**解决方案：**

**Windows：**
1. 下载：https://git-scm.com/download/win
2. 安装时使用默认选项
3. 重启终端

**Mac：**
```bash
xcode-select --install
```

**Linux (Ubuntu/Debian)：**
```bash
sudo apt update
sudo apt install git
```

---

## 📊 部署后的文件结构

理解部署后的结构有助于排查问题：

```
GitHub 仓库：mengma-rental-web
│
├── main 分支（源代码分支，可选）
│   ├── App.js                 # React Native 入口
│   ├── src/                   # 源代码目录
│   │   ├── screens/           # 页面组件
│   │   ├── components/        # 通用组件
│   │   └── config/            # 配置文件
│   ├── package.json           # 项目依赖
│   ├── app.json               # Expo 配置
│   └── scripts/
│       └── deploy-github-pages.sh  # 部署脚本
│
└── gh-pages 分支（GitHub Pages 读取此分支）
    ├── index.html             # 网站入口
    ├── favicon.ico            # 网站图标
    ├── metadata.json          # 元数据
    └── _expo/                 # 编译后的资源
        └── static/
            ├── js/            # JavaScript 文件
            ├── css/           # 样式文件
            └── media/         # 图片等资源
```

**重要：**
- GitHub Pages **只读取** `gh-pages` 分支
- `main` 分支用于存储源代码（可以不推送）
- 每次部署都会更新 `gh-pages` 分支

---

## 🔒 安全建议

### 1. Firebase 安全规则

确保 Firestore 数据库规则正确：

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

在 Firebase Console → Firestore Database → Rules 中配置。

### 2. 保护敏感信息

- ❌ 不要在代码中硬编码密码、私钥等敏感信息
- ✅ 使用 Firebase 客户端 SDK（本项目已采用）
- ✅ 依靠 Firebase Security Rules 保护数据

### 3. HTTPS 强制

GitHub Pages 默认启用 HTTPS，无需额外配置。

---

## 📈 性能优化建议

### 1. Gzip 压缩
GitHub Pages 自动启用 Gzip，无需配置。

### 2. CDN 加速
GitHub Pages 自带全球 CDN，访问速度优秀。

### 3. 浏览器缓存
静态资源文件名包含哈希值，浏览器会自动缓存。

### 4. 首次加载优化
- 首次访问可能需要 3-5 秒加载
- 后续访问会使用缓存，速度更快

---

## 🎉 完成！

恭喜你完成了整个部署流程！

**你的线上地址：**
```
https://<你的用户名>.github.io/mengma-rental-web/
```

现在你可以：
- ✅ 在任意电脑浏览器访问
- ✅ 分享给团队成员使用
- ✅ 在手机浏览器测试（部分功能可能受限）
- ✅ 随时更新代码并重新部署

---

## 📞 需要帮助？

如遇问题，请按顺序检查：

1. ✅ 部署脚本中的 `GITHUB_USER` 是否正确
2. ✅ GitHub Pages 是否指向 `gh-pages` 分支
3. ✅ Firebase Authorized domains 是否已添加你的域名
4. ✅ 浏览器控制台（F12）是否有报错信息
5. ✅ GitHub Actions 中构建是否成功

祝你使用愉快！🚀

---

**最后更新时间：** 2026-03-29  
**适用版本：** Expo SDK 50+
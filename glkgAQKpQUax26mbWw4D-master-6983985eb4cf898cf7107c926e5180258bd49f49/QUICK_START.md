# 🚀 蒙马商管公司租赁系统 - Web 版快速部署指南

## 3 分钟完成线上部署

### 第一步：修改脚本配置（30 秒）

打开 `scripts/deploy-github-pages.sh` 文件，找到第 8 行：

```bash
GITHUB_USER=""  # 请替换为你的 GitHub 用户名
```

填入你的 GitHub 用户名，例如：
```bash
GITHUB_USER="zhangsan"
```

### 第二步：执行一键部署（1 分钟）

在项目根目录终端运行：
```bash
./scripts/deploy-github-pages.sh
```

首次推送需要输入 GitHub 凭证：
- **Username**: 你的 GitHub 用户名
- **Password**: Personal Access Token（[获取链接](https://github.com/settings/tokens)）

### 第三步：开启 GitHub Pages（2 分钟）

1. 访问仓库设置：`https://github.com/<你的用户名>/mengma-rental-web/settings/pages`
2. Source 选择：**Deploy from a branch**
3. Branch 选择：**gh-pages** / **(root)**
4. 点击 **Save**

等待 1-2 分钟后，访问：
```
https://<你的用户名>.github.io/mengma-rental-web/
```

---

## ✅ 完成！

现在你的租赁系统已经上线，可以在任何电脑浏览器中访问使用。

## 🔄 后续更新

代码修改后，只需重新运行：
```bash
./scripts/deploy-github-pages.sh
```

GitHub Pages 会在 1-2 分钟内自动更新。

---

**详细文档**: 查看 [GITHUB_PAGES_GUIDE.md](./GITHUB_PAGES_GUIDE.md) 获取完整说明和故障排查。
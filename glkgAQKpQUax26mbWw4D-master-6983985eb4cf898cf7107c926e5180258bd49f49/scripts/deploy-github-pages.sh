#!/usr/bin/env bash
set -e

echo "🚀 开始部署到 GitHub Pages..."

# 配置变量
REPO_NAME="mengma-rental-web"
GITHUB_USER=""  # 请替换为你的 GitHub 用户名

# 检查是否已设置 GitHub 用户名
if [ -z "$GITHUB_USER" ]; then
    echo "❌ 请先在脚本中设置 GITHUB_USER 变量（你的 GitHub 用户名）"
    exit 1
fi

# 1. 清理并重新构建 Web 版本
echo "📦 正在构建 Web 版本..."
npx expo export -p web --clear

# 2. 进入 dist 目录
cd dist

# 3. 初始化 Git 仓库（如果尚未初始化）
if [ ! -d ".git" ]; then
    git init
fi

# 4. 配置 Git 用户信息（如果尚未配置）
git config user.name "GitHub Actions Bot" || true
git config user.email "github-actions[bot]@users.noreply.github.com" || true

# 5. 添加远程仓库（如果尚未添加）
REMOTE_URL="https://github.com/${GITHUB_USER}/${REPO_NAME}.git"
if ! git remote | grep -q "^origin$"; then
    git remote add origin "$REMOTE_URL"
else
    git remote set-url origin "$REMOTE_URL"
fi

# 6. 切换到 gh-pages 分支
git checkout -b gh-pages || git checkout gh-pages

# 7. 添加所有文件
git add .

# 8. 提交更改
COMMIT_MSG="chore: web release $(date '+%Y%m%d-%H%M%S')"
git commit -m "$COMMIT_MSG" || {
    echo "ℹ️  没有更改需要提交"
}

# 9. 推送到 GitHub
echo "📤 正在推送到 gh-pages 分支..."
git push -u origin gh-pages --force

# 10. 返回项目根目录
cd ..

echo ""
echo "✅ 部署完成！"
echo ""
echo "📍 GitHub Pages 地址："
echo "   https://${GITHUB_USER}.github.io/${REPO_NAME}/"
echo ""
echo "⚙️  请在 GitHub 仓库中开启 Pages 服务："
echo "   1. 访问 https://github.com/${GITHUB_USER}/${REPO_NAME}/settings/pages"
echo "   2. Source 选择：Deploy from a branch"
echo "   3. Branch 选择：gh-pages / (root)"
echo "   4. 点击 Save"
echo ""
echo "⏱️  等待 1-2 分钟后即可访问线上地址"
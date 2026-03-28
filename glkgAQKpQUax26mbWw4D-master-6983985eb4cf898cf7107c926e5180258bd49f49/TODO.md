# 蒙马商管公司租赁系统 - Web 线上部署

**目标：** 生成 Web 版本并部署到 GitHub Pages，实现“打开浏览器就能用”  
**技术栈：** Expo Web Export + GitHub Pages（纯静态托管）

---

## Task 1: 生成本地 Web 静态包 ✅

> 得到可部署的 `dist/` 文件夹

**文件：** `scripts/build-web.sh`（一键脚本）

- [x] 安装依赖 `npm ci`（保证干净）
- [x] 执行 `npx expo export -p web` 生成 `dist/`
- [x] 在 `dist/` 里生成 `404.html` 并复制一份 `index.html`（GitHub Pages 深层路由刷新兼容）
- [x] 输出 `dist/` 绝对路径提示

---

## Task 2: 创建 GitHub 仓库并首次推送

> 把静态包推到 GitHub，开启 Pages 服务

**文件：** `WEB_DEPLOYMENT_QUICK_GUIDE.md`（图文步骤，供非技术用户照做）

- [ ] 登录 GitHub → New Repository → 取名 `mengma-rent-web`（私有/公开均可）
- [ ] 不勾选“Initialize”保持空库
- [ ] 本地 `cd web-build` → 依次执行：
  - `git init`
  - `git add .`
  - `git commit -m "initial web export"`
  - `git branch -M main`
  - `git remote add origin https://github.com/<你的用户名>/mengma-rent-web.git`
  - `git push -u origin main`
- [ ] 进入仓库 Settings → Pages → Source 选 `main` 分支 `/ (root)` → Save
- [ ] 等待 30 s 左右，Pages 给出 https://<用户名>.github.io/mengma-rent-web/ 即为线上地址

---

## Task 3: 后续更新（可选）✅

> 代码有更新时重新导出并推送

**文件：** `scripts/deploy-github-pages.sh`（一键更新脚本）

- [x] 重新跑 `npx expo export -p web`
- [x] `cd dist`
- [x] `git add . && git commit -m "release $(date +%F)"`
- [x] `git push`（Pages 会自动重新部署，2 分钟内生效）

---

## Task 4: 下载与离线使用说明

> 给纯小白用户也留一条“下载静态包→本地双击 index.html 即可运行”的退路

**文件：** `GITHUB_PAGES_GUIDE.md`

- [ ] 在仓库首页放 Release：上传 `web-build.zip`  
  用户下载后解压 → 双击 `index.html` 即可在电脑浏览器离线使用
- [ ] 提供二维码（线上地址）供手机扫码即开
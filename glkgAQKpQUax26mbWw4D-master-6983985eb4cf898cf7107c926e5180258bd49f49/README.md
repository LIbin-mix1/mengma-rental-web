# 商管公司租赁系统

一个基于 React Native + Firebase 的全功能商管公司租赁管理应用，支持多角色权限控制、房屋管理、租户管理、逾期检测等功能。

## 📱 功能特性

### 核心功能
- ✅ **多角色认证系统**：管理员、经理、普通用户三级权限
- ✅ **房屋管理**：新增/编辑/删除房屋，支持多种类型和状态
- ✅ **租户管理**：租户信息维护，自动逾期检测
- ✅ **用户管理**：仅管理员可操作，支持角色分配
- ✅ **权限控制**：行级/按钮级权限控制
- ✅ **逾期检测**：自动检测租户付款逾期状态

### 技术特性
- 🔐 Firebase Authentication 认证
- 📦 Firestore 实时数据库
- 🎨 现代化 UI 设计
- 📱 响应式布局
- 🔔 统一 Toast 通知
- 🛡️ Firestore 安全规则

## 🚀 快速开始

### 环境要求
- Node.js >= 16.x
- npm >= 8.x
- Expo CLI >= 6.x
- Android Studio / Xcode（用于真机测试）

### 安装步骤

1. **克隆项目**
```bash
git clone <your-repo-url>
cd shangguan-rental-system
```

2. **安装依赖**
```bash
npm install
```

3. **配置 Firebase**
   - 在 [Firebase 控制台](https://console.firebase.google.com/) 创建项目
   - 启用 Authentication（邮箱/密码登录）
   - 启用 Firestore Database
   - 复制配置到 `src/config/firebase.js`

4. **部署 Firestore 规则**
```bash
firebase deploy --only firestore:rules
```

5. **启动开发服务器**
```bash
npm start
```

## 📦 打包发布

### Android APK 构建

#### 方法一：使用 EAS Build（推荐）

1. **安装 EAS CLI**
```bash
npm install -g eas-cli
```

2. **配置 EAS**
```bash
eas login
eas build:configure
```

3. **生成 Keystore（首次构建）**
```bash
cd android
keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

4. **构建 APK**
```bash
# 内部测试版
eas build -p android --profile preview

# 生产版
eas build -p android --profile production
```

5. **本地构建（可选）**
```bash
cd android
./gradlew assembleRelease
# 输出：android/app/build/outputs/apk/release/app-release.apk
```

#### 方法二：本地构建

1. **配置 gradle.properties**
```properties
MYAPP_UPLOAD_STORE_FILE=my-release-key.keystore
MYAPP_UPLOAD_KEY_ALIAS=my-key-alias
MYAPP_UPLOAD_STORE_PASSWORD=your-password
MYAPP_UPLOAD_KEY_PASSWORD=your-password
```

2. **执行构建**
```bash
cd android
./gradlew clean
./gradlew assembleRelease
```

### iOS IPA 构建

#### 前置要求
- macOS 系统
- Xcode >= 14.x
- Apple Developer 账号

#### 方法一：使用 EAS Build（推荐）

```bash
# 登录 Apple 开发者账号
eas build -p ios --profile production
```

#### 方法二：Xcode Archive

1. **打开 Xcode 项目**
```bash
cd ios
open PropertyManager.xcworkspace
```

2. **配置 Signing & Capabilities**
   - 选择 Team
   - 配置 Bundle Identifier
   - 设置 Provisioning Profile

3. **Archive**
   - Product → Archive
   - 等待构建完成

4. **导出 IPA**
   - Distribute App
   - Ad Hoc / App Store
   - 选择 Export Options
   - 导出 IPA 文件

输出路径：`build/ios/ShangguanRental.ipa`

## 📁 项目结构

```
shangguan-rental-system/
├── src/
│   ├── components/          # 可复用组件
│   │   ├── LogoutButton.js
│   │   ├── PermissionGuard.js
│   │   └── PropertyCard.js
│   ├── config/              # 配置文件
│   │   └── firebase.js
│   ├── contexts/            # React Context
│   │   └── AuthContext.js
│   ├── hooks/               # 自定义 Hooks
│   │   └── useCollection.js
│   ├── navigation/          # 导航配置
│   │   └── AppNavigator.js
│   ├── screens/             # 页面组件
│   │   ├── Auth/           # 认证相关
│   │   ├── Home/           # 首页
│   │   ├── Properties/     # 房屋管理
│   │   ├── Tenants/        # 租户管理
│   │   └── Users/          # 用户管理
│   └── utils/              # 工具函数
│       ├── paymentDueChecker.js
│       └── toast.js
├── firestore.rules          # Firestore 安全规则
├── package.json
└── README.md
```

## 👥 用户角色说明

| 角色 | 权限 |
|------|------|
| **管理员 (admin)** | 所有权限，包括用户管理、系统配置 |
| **经理 (manager)** | 房屋/租户管理，查看数据，无用户管理权限 |
| **普通用户 (user)** | 只读权限，查看房屋和租户信息 |

## 🔒 安全规则

项目包含完整的 Firestore 安全规则（`firestore.rules`），确保：
- 未登录用户无法访问任何数据
- 普通用户只能读取数据
- 经理可以读写房屋和租户数据
- 只有管理员可以管理用户

部署前请确保已测试规则：
```bash
firebase emulators:start
firebase emulators:exec "npm test"
```

## 🛠️ 常见问题

### 1. 构建失败
- 清理缓存：`npm start -- --reset-cache`
- 重新安装依赖：`rm -rf node_modules && npm install`

### 2. Firebase 连接错误
- 检查 `firebase.js` 配置是否正确
- 确认 Firebase 项目已启用 Authentication 和 Firestore

### 3. 权限问题
- 确保用户已在 Firestore 中创建文档
- 检查 `AuthContext` 中的角色加载逻辑

## 📝 更新日志

### v1.0.0
- ✅ 完整的多角色认证系统
- ✅ 房屋管理模块
- ✅ 租户管理模块（含逾期检测）
- ✅ 用户管理模块
- ✅ 权限控制系统
- ✅ 打包发布流程

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**开发团队** - 商管公司租赁系统团队
**最后更新** - 2024 年
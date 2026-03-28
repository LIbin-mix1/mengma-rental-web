# 商管公司租赁系统 - 部署与打包指南

## 📋 目录
1. [Firebase 配置](#firebase-配置)
2. [本地开发环境](#本地开发环境)
3. [Android APK 打包](#android-apk-打包)
4. [iOS IPA 打包](#ios-ipa-打包)
5. [Firestore 数据库规则](#firestore-数据库规则)
6. [常见问题](#常见问题)

---

## 🔥 Firebase 配置

### 1. 创建 Firebase 项目
1. 访问 [Firebase 控制台](https://console.firebase.google.com/)
2. 点击"添加项目"
3. 输入项目名称（例如：shangguan-rental-system）
4. 启用 Google Analytics（可选）
5. 创建项目

### 2. 获取 Firebase 配置
1. 进入项目设置（齿轮图标）
2. 向下滚动到"您的应用"部分
3. 点击 Web 应用图标（`</>`）
4. 注册应用并复制配置对象

### 3. 更新配置文件
编辑 `src/config/firebase.js`，替换占位符：

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456",
  measurementId: "G-XXXXXXXXXX"
};
```

### 4. 启用认证服务
1. 在 Firebase 控制台左侧菜单选择"Authentication"
2. 点击"开始使用"
3. 启用"电子邮件/密码"登录方式
4. 保存配置

### 5. 创建 Firestore 数据库
1. 在左侧菜单选择"Firestore Database"
2. 点击"创建数据库"
3. 选择"以测试模式开始"（稍后会配置安全规则）
4. 选择最近的位置

### 6. 部署安全规则
将 `firestore.rules` 文件内容复制到 Firebase 控制台的 Firestore 规则编辑器中并发布。

---

## 💻 本地开发环境

### 前置要求
- Node.js >= 16.x
- npm >= 8.x
- Expo CLI
- Android Studio（Android 开发）
- Xcode（iOS 开发，仅 macOS）

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm start
```

### 运行应用
- **Android**: `npm run android`
- **iOS**: `npm run ios`
- **Web**: `npm run web`

---

## 🤖 Android APK 打包

### 方法一：使用 EAS Build（推荐）

#### 1. 安装 EAS CLI
```bash
npm install -g eas-cli
```

#### 2. 登录 Expo 账号
```bash
eas login
```

#### 3. 配置 EAS Build
```bash
eas build:configure
```

#### 4. 创建 Android Keystore
```bash
keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

将生成的 keystore 文件放在项目根目录。

#### 5. 更新 eas.json
```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "android": {
        "buildType": "apk"
      },
      "distribution": "internal"
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

#### 6. 构建 APK
```bash
# 内部测试版 APK
eas build -p android --profile preview

# 生产版本（AAB）
eas build -p android --profile production
```

### 方法二：本地构建

#### 1. 安装 Android Studio
下载并安装 [Android Studio](https://developer.android.com/studio)

#### 2. 配置环境变量
```bash
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
```

#### 3. 生成签名密钥库
```bash
keytool -genkey -v -keystore ~/my-upload-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

#### 4. 配置 app.json
在 `app.json` 中添加：
```json
{
  "expo": {
    "android": {
      "package": "com.yourcompany.propertymanager",
      "versionCode": 1,
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#7C3AED"
      }
    }
  }
}
```

#### 5. 构建
```bash
eas build -p android --local
```

---

## 🍎 iOS IPA 打包

### 前置要求
- macOS 操作系统
- Xcode 14+
- Apple Developer 账号（$99/年）

### 1. 配置 iOS 证书

#### 创建 App ID
1. 登录 [Apple Developer](https://developer.apple.com/)
2. 进入 Certificates, IDs & Profiles
3. 创建新的 App ID
4. 启用 Push Notifications

#### 创建分发证书
1. 在 Keychain Access 中创建证书请求
2. 上传到 Apple Developer 后台
3. 下载并安装证书

### 2. 配置 app.json
```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.yourcompany.propertymanager",
      "buildNumber": "1.0.0",
      "supportsTablet": false,
      "infoPlist": {
        "NSCameraUsageDescription": "需要相机权限扫描证件",
        "NSPhotoLibraryUsageDescription": "需要相册权限上传图片"
      }
    }
  }
}
```

### 3. 配置 Export Options
编辑 `ios/ExportOptions.plist`：
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>method</key>
    <string>app-store</string>
    <key>teamID</key>
    <string>YOUR_TEAM_ID</string>
    <key>uploadBitcode</key>
    <false/>
    <key>uploadSymbols</key>
    <true/>
</dict>
</plist>
```

### 4. 构建 IPA
```bash
# 使用 EAS Build
eas build -p ios --profile production

# 本地构建（需要 macOS + Xcode）
eas build -p ios --local
```

### 5. 提交到 App Store
```bash
eas submit -p ios --latest
```

---

## 🔒 Firestore 数据库规则

项目已包含 `firestore.rules` 文件，内容如下：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // 辅助函数：检查用户是否登录
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // 辅助函数：获取用户角色
    function getUserRole() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
    }
    
    // 辅助函数：检查是否为管理员
    function isAdmin() {
      return getUserRole() == 'admin';
    }
    
    // 辅助函数：检查是否为经理或管理员
    function isManagerOrAdmin() {
      let role = getUserRole();
      return role == 'manager' || role == 'admin';
    }
    
    // users 集合规则
    match /users/{userId} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isManagerOrAdmin());
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isAuthenticated() && (request.auth.uid == userId || isAdmin());
      allow delete: if isAuthenticated() && isAdmin();
    }
    
    // properties 集合规则
    match /properties/{propertyId} {
      allow read: if isAuthenticated();
      allow create, update: if isAuthenticated() && isManagerOrAdmin();
      allow delete: if isAuthenticated() && isAdmin();
    }
    
    // tenants 集合规则
    match /tenants/{tenantId} {
      allow read: if isAuthenticated();
      allow create, update: if isAuthenticated() && isManagerOrAdmin();
      allow delete: if isAuthenticated() && isAdmin();
    }
    
    // payments 集合规则
    match /payments/{paymentId} {
      allow read: if isAuthenticated();
      allow create, update: if isAuthenticated() && isManagerOrAdmin();
      allow delete: if isAuthenticated() && isAdmin();
    }
    
    // notifications 集合规则
    match /notifications/{notificationId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated() && isManagerOrAdmin();
      allow update, delete: if isAuthenticated() && isAdmin();
    }
    
    // settings 集合规则
    match /settings/{settingId} {
      allow read: if isAuthenticated() && isManagerOrAdmin();
      allow write: if isAuthenticated() && isAdmin();
    }
  }
}
```

### 部署规则
```bash
firebase deploy --only firestore:rules
```

---

## ❓ 常见问题

### Q1: 构建时提示 "Firebase config not found"
**A:** 确保已在 `src/config/firebase.js` 中填写正确的 Firebase 配置信息。

### Q2: Android 构建失败 "SDK location not found"
**A:** 
1. 安装 Android Studio
2. 配置 `ANDROID_HOME` 环境变量
3. 在 `local.properties` 中指定 SDK 路径

### Q3: iOS 构建时证书错误
**A:**
1. 确认已加入 Apple Developer Program
2. 检查证书是否过期
3. 重新生成 Provisioning Profile

### Q4: 用户无法登录
**A:**
1. 检查 Firebase Authentication 是否启用邮箱/密码登录
2. 确认 Firestore 中有用户文档
3. 查看浏览器控制台的错误信息

### Q5: 数据无法读取/写入
**A:**
1. 检查 Firestore 安全规则配置
2. 确认用户有相应权限
3. 查看 Firebase 控制台的日志

### Q6: APK 安装后闪退
**A:**
1. 检查 Firebase 配置是否正确
2. 查看 `adb logcat` 输出日志
3. 确认所有依赖项版本兼容

---

## 📞 技术支持

如遇到问题，请检查：
1. [Expo 文档](https://docs.expo.dev/)
2. [Firebase 文档](https://firebase.google.com/docs)
3. [React Native 文档](https://reactnative.dev/)

---

## 📝 更新日志

### v1.0.0 (2024-01-01)
- ✅ 用户认证系统（注册/登录/登出）
- ✅ 权限守卫（管理员/经理/普通用户）
- ✅ 房屋管理（CRUD + 状态切换）
- ✅ 租户管理（CRUD + 逾期检测）
- ✅ 用户管理（仅管理员）
- ✅ Toast 通知工具
- ✅ 通用 Hooks
- ✅ Android APK 打包支持
- ✅ iOS IPA 打包支持

---

**祝您部署顺利！** 🎉
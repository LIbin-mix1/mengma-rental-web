// Firebase 配置
// 请在使用前替换为您的 Firebase 项目配置信息
// 可在 Firebase 控制台获取：https://console.firebase.google.com/

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};

// 初始化 Firebase
const app = initializeApp(firebaseConfig);

// 导出服务实例
export const db = getFirestore(app);
export const auth = getAuth(app);

// Firestore 集合常量
export const COLLECTIONS = {
  USERS: 'users',
  PROPERTIES: 'properties',
  TENANTS: 'tenants',
  PAYMENTS: 'payments',
  NOTIFICATIONS: 'notifications',
  SETTINGS: 'settings'
};

// 用户角色常量
export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user'
};

// 房屋状态常量
export const PROPERTY_STATUS = {
  AVAILABLE: 'available',      // 待租
  RENTED: 'rented',            // 已租
  MAINTENANCE: 'maintenance'   // 维修
};

// 房屋类型常量
export const PROPERTY_TYPES = {
  RESIDENTIAL: 'residential',  // 住宅
  COMMERCIAL: 'commercial',    // 商铺
  WAREHOUSE: 'warehouse'       // 仓库
};

// 付款方式常量
export const PAYMENT_TYPES = {
  MONTHLY: 'monthly',   // 月付
  QUARTERLY: 'quarterly', // 季付
  YEARLY: 'yearly'      // 年付
};

export default app;
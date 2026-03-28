import React, { createContext, useState, useContext, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext({});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);

  // 用户注册
  async function signup(email, password, name, role = 'user') {
    try {
      // 创建 Firebase 认证用户
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // 更新用户资料
      await updateProfile(userCredential.user, {
        displayName: name
      });

      // 在 Firestore 中创建用户文档
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        uid: userCredential.user.uid,
        email: email,
        name: name,
        role: role, // admin, manager, user
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      return { success: true };
    } catch (error) {
      console.error('注册错误:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  // 用户登录
  async function login(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // 获取用户角色信息
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setUserRole(userData.role);
      } else {
        // 如果用户文档不存在，默认为普通用户
        setUserRole('user');
      }

      return { success: true };
    } catch (error) {
      console.error('登录错误:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  // 用户注销
  async function logout() {
    try {
      await signOut(auth);
      setUser(null);
      setUserRole(null);
      return { success: true };
    } catch (error) {
      console.error('注销错误:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  // 监听认证状态变化
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // 获取用户角色
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUser({
            ...firebaseUser,
            role: userData.role
          });
          setUserRole(userData.role);
        } else {
          setUser(firebaseUser);
          setUserRole('user');
        }
      } else {
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // 权限检查辅助函数
  const hasPermission = (requiredRole) => {
    const roleHierarchy = {
      'admin': 3,
      'manager': 2,
      'user': 1
    };

    const userLevel = roleHierarchy[userRole] || 0;
    const requiredLevel = roleHierarchy[requiredRole] || 0;

    return userLevel >= requiredLevel;
  };

  const value = {
    user,
    userRole,
    loading,
    signup,
    login,
    logout,
    hasPermission,
    isAdmin: () => userRole === 'admin',
    isManager: () => userRole === 'manager' || userRole === 'admin',
    isUser: () => true // 所有登录用户都是普通用户或更高
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

/**
 * 权限守卫组件
 * @param {Object} props
 * @param {string[]} props.allowedRoles - 允许访问的角色数组 ['admin', 'manager', 'user']
 * @param {React.ReactNode} props.children - 子组件
 * @param {boolean} props.hideInsteadOfDisable - true: 隐藏组件 / false: 禁用并显示提示 (默认 false)
 * @param {string} props.fallbackMessage - 自定义提示信息
 */
export default function PermissionGuard({
  allowedRoles = [],
  children,
  hideInsteadOfDisable = false,
  fallbackMessage
}) {
  const { userRole, hasPermission } = useAuth();

  // 检查是否有权限
  const hasAccess = allowedRoles.some(role => hasPermission(role));

  if (!hasAccess) {
    if (hideInsteadOfDisable) {
      return null;
    }

    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Ionicons name="lock-closed" size={48} color="#9CA3AF" />
          <Text style={styles.title}>权限不足</Text>
          <Text style={styles.message}>
            {fallbackMessage || `此功能仅对 ${formatRoles(allowedRoles)} 开放`}
          </Text>
          <Text style={styles.hint}>当前角色：{translateRole(userRole)}</Text>
        </View>
      </View>
    );
  }

  return <>{children}</>;
}

// 格式化角色列表
function formatRoles(roles) {
  const roleNames = roles.map(role => translateRole(role));
  if (roleNames.length === 1) return roleNames[0];
  if (roleNames.length === 2) return roleNames.join(' 或 ');
  return roleNames.slice(0, -1).join('、') + ' 或 ' + roleNames[roleNames.length - 1];
}

// 翻译角色名称
function translateRole(role) {
  switch (role) {
    case 'admin':
      return '管理员';
    case 'manager':
      return '经理';
    case 'user':
      return '普通用户';
    default:
      return role;
  }
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  content: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12,
  },
  message: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  hint: {
    fontSize: 12,
    color: '#D1D5DB',
    marginTop: 12,
    fontStyle: 'italic',
  },
});
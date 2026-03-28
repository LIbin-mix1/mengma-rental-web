import { Alert } from 'react-native';

/**
 * 统一 Toast 通知工具
 * 使用 React Native 原生 Alert，也可替换为 react-native-toast-message 等第三方库
 */

// 成功提示
export function showToastSuccess(message, title = '成功') {
  Alert.alert(title, message, [{ text: '确定', style: 'default' }]);
}

// 错误提示
export function showToastError(message, title = '错误') {
  Alert.alert(title, message, [{ text: '确定', style: 'destructive' }]);
}

// 警告提示
export function showToastWarning(message, title = '提示') {
  Alert.alert(title, message, [{ text: '知道了', style: 'default' }]);
}

// 信息提示
export function showToastInfo(message, title = '提示') {
  Alert.alert(title, message, [{ text: '好的', style: 'default' }]);
}

// 确认对话框
export function showConfirmDialog(message, onConfirm, onCancel, title = '确认') {
  Alert.alert(
    title,
    message,
    [
      {
        text: '取消',
        style: 'cancel',
        onPress: onCancel
      },
      {
        text: '确定',
        style: 'destructive',
        onPress: onConfirm
      }
    ]
  );
}

// 网络错误提示
export function showNetworkError() {
  showToastError('网络连接失败，请检查网络设置');
}

// 权限不足提示
export function showPermissionDenied(requiredRole) {
  const roleNames = {
    admin: '管理员',
    manager: '经理',
    user: '普通用户'
  };
  showToastError(`此功能仅对 ${roleNames[requiredRole] || requiredRole} 开放`, '权限不足');
}

// 操作成功提示（带回调）
export function showSuccessWithCallback(message, callback, delay = 1000) {
  Alert.alert('成功', message, [
    {
      text: '确定',
      onPress: () => {
        if (callback) setTimeout(callback, delay);
      }
    }
  ]);
}

export default {
  showToastSuccess,
  showToastError,
  showToastWarning,
  showToastInfo,
  showConfirmDialog,
  showNetworkError,
  showPermissionDenied,
  showSuccessWithCallback
};
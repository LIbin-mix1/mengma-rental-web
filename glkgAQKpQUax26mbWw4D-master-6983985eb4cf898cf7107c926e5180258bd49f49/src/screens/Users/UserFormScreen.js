import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { doc, setDoc, updateDoc, serverTimestamp, collection } from 'firebase/firestore';
import { createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { db, auth } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { showToastSuccess, showToastError } from '../../utils/toast';

export default function UserFormScreen({ navigation, route }) {
  const { user: currentUser, hasPermission } = useAuth();
  const existingUser = route.params?.user;
  const isEdit = !!existingUser;

  // 权限检查 - 仅管理员可访问
  if (!hasPermission('admin')) {
    return (
      <View style={styles.permissionDenied}>
        <Ionicons name="lock-closed" size={64} color="#D1D5DB" />
        <Text style={styles.permissionText}>无权访问</Text>
        <Text style={styles.permissionHint}>仅管理员可管理用户</Text>
      </View>
    );
  }

  // 表单状态
  const [formData, setFormData] = useState({
    email: existingUser?.email || '',
    name: existingUser?.name || '',
    role: existingUser?.role || 'user',
    status: existingUser?.status || 'active'
  });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPasswordFields, setShowPasswordFields] = useState(!isEdit);

  // 更新表单字段
  const updateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 保存用户
  const handleSave = async () => {
    // 验证必填字段
    if (!formData.email.trim()) {
      showToastError('请输入邮箱');
      return;
    }

    // 邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showToastError('请输入有效的邮箱地址');
      return;
    }

    if (!isEdit) {
      // 新建用户需要密码
      if (!password) {
        showToastError('请设置密码');
        return;
      }
      if (password.length < 6) {
        showToastError('密码长度至少 6 位');
        return;
      }
      if (password !== confirmPassword) {
        showToastError('两次输入的密码不一致');
        return;
      }
    }

    // 防止修改自己的角色为普通用户
    if (isEdit && existingUser.id === currentUser?.uid && formData.role !== 'admin') {
      showToastError('不能降低自己的管理员权限');
      return;
    }

    // 检查唯一管理员
    if (isEdit && existingUser.role === 'admin' && formData.role !== 'admin') {
      // 这里可以添加逻辑检查是否还有其他管理员
      // 简化处理，不阻止但给出警告
    }

    setLoading(true);
    try {
      const userData = {
        email: formData.email.trim(),
        name: formData.name.trim(),
        role: formData.role,
        status: formData.status,
        updatedAt: serverTimestamp()
      };

      if (isEdit) {
        // 更新现有用户
        const userRef = doc(db, 'users', existingUser.id);
        await updateDoc(userRef, userData);
        showToastSuccess('用户信息已更新');
      } else {
        // 创建新用户
        // 方法 1：创建 Firebase Auth 用户 + Firestore 文档
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, password);
        
        userData.uid = userCredential.user.uid;
        userData.createdAt = serverTimestamp();
        userData.isDeleted = false;
        
        await setDoc(doc(db, 'users', userCredential.user.uid), userData);
        
        showToastSuccess('用户创建成功', () => {
          navigation.goBack();
        });
        return; // 提前返回，避免重复导航
      }

      navigation.goBack();
    } catch (error) {
      console.error('保存用户错误:', error);
      
      // 处理特定错误
      if (error.code === 'auth/email-already-in-use') {
        showToastError('该邮箱已被注册');
      } else if (error.code === 'auth/invalid-email') {
        showToastError('邮箱格式不正确');
      } else if (error.code === 'auth/weak-password') {
        showToastError('密码强度不足');
      } else {
        showToastError(isEdit ? '更新失败' : '创建失败');
      }
    } finally {
      setLoading(false);
    }
  };

  // 发送密码重置邮件
  const handleSendPasswordReset = async () => {
    if (!existingUser?.email) {
      showToastError('用户邮箱不存在');
      return;
    }

    try {
      await sendPasswordResetEmail(auth, existingUser.email);
      showToastSuccess('密码重置邮件已发送');
    } catch (error) {
      console.error('发送重置邮件错误:', error);
      showToastError('发送失败，请重试');
    }
  };

  // 渲染输入框
  const renderInput = (label, field, placeholder, secureTextEntry = false, keyboardType = 'default') => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, secureTextEntry && styles.inputSecure]}
        placeholder={placeholder}
        value={field === 'email' ? formData.email : field === 'name' ? formData.name : field === 'password' ? password : confirmPassword}
        onChangeText={(value) => {
          if (field === 'password') setPassword(value);
          else if (field === 'confirmPassword') setConfirmPassword(value);
          else updateField(field, value);
        }}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );

  // 渲染选择器
  const renderPicker = (label, field, options) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={formData[field]}
          onValueChange={(value) => updateField(field, value)}
          style={styles.picker}
        >
          {options.map((opt) => (
            <Picker.Item key={opt.value} label={opt.label} value={opt.value} />
          ))}
        </Picker>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* 基本信息 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>基本信息</Text>
          {renderInput('邮箱 *', 'email', 'user@example.com', false, 'email-address')}
          {renderInput('姓名', 'name', '可选', false, 'default')}
        </View>

        {/* 权限设置 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>权限设置</Text>
          {renderPicker('用户角色', 'role', [
            { value: 'user', label: '普通用户' },
            { value: 'manager', label: '经理' },
            { value: 'admin', label: '管理员' }
          ])}
          {renderPicker('账户状态', 'status', [
            { value: 'active', label: '正常' },
            { value: 'pending', label: '待审核' },
            { value: 'inactive', label: '停用' }
          ])}
        </View>

        {/* 密码设置（仅新建用户） */}
        {!isEdit && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>密码设置</Text>
            {renderInput('密码 *', 'password', '至少 6 位', true)}
            {renderInput('确认密码 *', 'confirmPassword', '再次输入密码', true)}
          </View>
        )}

        {/* 编辑模式额外操作 */}
        {isEdit && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>账户操作</Text>
            <TouchableOpacity
              style={styles.resetPasswordButton}
              onPress={handleSendPasswordReset}
            >
              <Ionicons name="mail-outline" size={20} color="#7C3AED" />
              <Text style={styles.resetPasswordText}>发送密码重置邮件</Text>
            </TouchableOpacity>
            <Text style={styles.hintText}>
              用户将通过邮件收到重置密码链接
            </Text>
          </View>
        )}

        {/* 保存按钮 */}
        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="save-outline" size={24} color="#fff" />
              <Text style={styles.saveButtonText}>
                {isEdit ? '保存修改' : '创建用户'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scrollView: {
    flex: 1,
  },
  permissionDenied: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    padding: 40,
  },
  permissionText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6B7280',
    marginTop: 16,
  },
  permissionHint: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  inputSecure: {
    letterSpacing: 2,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  picker: {
    height: 56,
  },
  resetPasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  resetPasswordText: {
    fontSize: 16,
    color: '#7C3AED',
    fontWeight: '500',
    marginLeft: 12,
  },
  hintText: {
    fontSize: 13,
    color: '#9CA3AF',
    lineHeight: 20,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7C3AED',
    marginHorizontal: 20,
    marginVertical: 20,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  bottomPadding: {
    height: 40,
  },
});
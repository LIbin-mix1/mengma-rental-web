import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { Picker } from '@react-native-picker/picker';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();

  const handleRegister = async () => {
    // 验证输入
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('提示', '请填写所有必填项');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('提示', '两次输入的密码不一致');
      return;
    }

    if (password.length < 6) {
      Alert.alert('提示', '密码长度至少为 6 位');
      return;
    }

    setLoading(true);
    const result = await signup(email, password, name, role);
    setLoading(false);

    if (result.success) {
      Alert.alert(
        '注册成功',
        '您的账号已提交审核，管理员审核后即可登录使用。',
        [
          {
            text: '确定',
            onPress: () => navigation.navigate('Login')
          }
        ]
      );
    } else {
      Alert.alert('注册失败', result.error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="person-add" size={60} color="#7C3AED" />
          <Text style={styles.title}>创建账号</Text>
          <Text style={styles.subtitle}>蒙马商管公司租赁系统</Text>
        </View>

        {/* 表单区域 */}
        <View style={styles.form}>
          {/* 姓名 */}
          <View style={styles.inputContainer}>
            <Ionicons name="person-outline" size={24} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="姓名"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>

          {/* 邮箱 */}
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={24} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="邮箱"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* 密码 */}
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={24} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="密码"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          {/* 确认密码 */}
          <View style={styles.inputContainer}>
            <Ionicons name="shield-checkmark-outline" size={24} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="确认密码"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          {/* 角色选择 */}
          <View style={styles.pickerContainer}>
            <Ionicons name="people-outline" size={24} color="#666" style={styles.inputIcon} />
            <Picker
              selectedValue={role}
              onValueChange={setRole}
              style={styles.picker}
            >
              <Picker.Item label="普通用户" value="user" />
              <Picker.Item label="经理" value="manager" />
              <Picker.Item label="管理员" value="admin" />
            </Picker>
          </View>

          <Text style={styles.roleHint}>
            {role === 'admin' && '🔐 管理员：拥有全部权限，可管理所有用户、房屋和租户'}
            {role === 'manager' && '📋 经理：可管理房屋和租户，查看数据报表'}
            {role === 'user' && '👤 普通用户：仅可查看已分配的房屋和租户信息'}
          </Text>

          {/* 注册按钮 */}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="person-add-outline" size={24} color="#fff" style={styles.buttonIcon} />
                <Text style={styles.buttonText}>立即注册</Text>
              </>
            )}
          </TouchableOpacity>

          {/* 返回登录 */}
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.linkText}>
              已有账号？<Text style={styles.linkTextBold}>立即登录</Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* 底部说明 */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>注册即表示同意服务条款和隐私政策</Text>
          <Text style={styles.footerText}>新账号需要管理员审核后才能登录</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF5FF',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4C1D95',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B5B95',
    marginTop: 6,
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: '#F9FAFB',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  inputIcon: {
    paddingLeft: 16,
    paddingRight: 12,
  },
  input: {
    flex: 1,
    height: 56,
    fontSize: 16,
    color: '#1F2937',
  },
  picker: {
    flex: 1,
    height: 56,
  },
  roleHint: {
    fontSize: 13,
    color: '#6B5B95',
    marginBottom: 16,
    lineHeight: 18,
    backgroundColor: '#F3E8FF',
    padding: 12,
    borderRadius: 8,
  },
  button: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  linkButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  linkText: {
    color: '#6B5B95',
    fontSize: 15,
  },
  linkTextBold: {
    color: '#7C3AED',
    fontWeight: '600',
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 4,
  },
});
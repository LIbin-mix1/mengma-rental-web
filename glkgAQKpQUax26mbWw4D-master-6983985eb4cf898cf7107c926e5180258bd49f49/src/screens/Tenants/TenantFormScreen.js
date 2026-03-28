import React, { useState, useEffect } from 'react';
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
  Platform,
  DatePickerAndroid
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { doc, setDoc, updateDoc, serverTimestamp, getDoc, collection, writeBatch } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { showToastSuccess, showToastError } from '../../utils/toast';
import { calculateNextPaymentDate } from '../../utils/paymentDueChecker';

export default function TenantFormScreen({ navigation, route }) {
  const { userRole, hasPermission } = useAuth();
  const tenant = route.params?.tenant;
  const isEdit = !!tenant;

  // 权限检查
  if (!hasPermission('manager')) {
    return (
      <View style={styles.permissionDenied}>
        <Ionicons name="lock-closed" size={64} color="#D1D5DB" />
        <Text style={styles.permissionText}>无权访问</Text>
        <Text style={styles.permissionHint}>仅管理员和经理可操作</Text>
      </View>
    );
  }

  // 获取可用房屋列表
  const [properties, setProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(true);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'properties'));
      const items = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(item => !item.isDeleted && item.status === 'available');
      setProperties(items);
    } catch (error) {
      console.error('加载房屋列表错误:', error);
    } finally {
      setLoadingProperties(false);
    }
  };

  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    idCard: '',
    address: '',
    propertyId: '',
    propertyName: '',
    moveInDate: '',
    moveOutDate: '',
    paymentType: 'monthly',
    nextPaymentDate: '',
    rentAmount: '',
    deposit: '',
    status: 'active',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerField, setDatePickerField] = useState('');

  // 编辑模式加载数据
  useEffect(() => {
    if (isEdit && tenant) {
      setFormData({
        name: tenant.name || '',
        phone: tenant.phone || '',
        idCard: tenant.idCard || '',
        address: tenant.address || '',
        propertyId: tenant.propertyId || '',
        propertyName: tenant.propertyName || '',
        moveInDate: tenant.moveInDate || '',
        moveOutDate: tenant.moveOutDate || '',
        paymentType: tenant.paymentType || 'monthly',
        nextPaymentDate: tenant.nextPaymentDate || '',
        rentAmount: tenant.rentAmount?.toString() || '',
        deposit: tenant.deposit?.toString() || '',
        status: tenant.status || 'active',
        notes: tenant.notes || ''
      });
    }
  }, []);

  // 选择日期
  const selectDate = (field) => {
    setDatePickerField(field);
    if (Platform.OS === 'android') {
      DatePickerAndroid.open(
        {
          date: formData[field] ? new Date(formData[field]).getTime() : Date.now(),
          mode: 'default'
        },
        ({ action, year, month, day }) => {
          if (action === DatePickerAndroid.dateSetAction) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            updateField(field, dateStr);
            
            // 如果是入住日期，自动计算下次付款日期
            if (field === 'moveInDate' && formData.paymentType) {
              const nextDate = calculateNextPaymentDate(dateStr, formData.paymentType);
              updateField('nextPaymentDate', nextDate);
            }
          }
        }
      );
    } else {
      // iOS 可以使用 @react-native-community/datetimepicker
      Alert.alert('提示', 'iOS 设备请使用日期选择器组件');
    }
  };

  // 更新表单字段
  const updateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // 当付款方式改变时，重新计算下次付款日期
    if (field === 'paymentType' && formData.moveInDate) {
      const nextDate = calculateNextPaymentDate(formData.moveInDate, value);
      setTimeout(() => {
        setFormData(prev => ({
          ...prev,
          nextPaymentDate: nextDate
        }));
      }, 100);
    }

    // 当选择房屋时，自动填充房屋名称和租金
    if (field === 'propertyId') {
      const selectedProperty = properties.find(p => p.id === value);
      if (selectedProperty) {
        setTimeout(() => {
          setFormData(prev => ({
            ...prev,
            propertyName: selectedProperty.name,
            rentAmount: selectedProperty.totalPrice?.toString() || '',
            deposit: selectedProperty.deposit?.toString() || ''
          }));
        }, 100);
      }
    }
  };

  // 保存租户
  const handleSave = async () => {
    // 验证必填字段
    if (!formData.name.trim()) {
      showToastError('请输入租户姓名');
      return;
    }
    if (!formData.phone.trim()) {
      showToastError('请输入联系电话');
      return;
    }
    if (!formData.propertyId) {
      showToastError('请选择关联房屋');
      return;
    }
    if (!formData.moveInDate) {
      showToastError('请选择入住日期');
      return;
    }

    setLoading(true);
    try {
      const tenantData = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        idCard: formData.idCard.trim(),
        address: formData.address.trim(),
        propertyId: formData.propertyId,
        propertyName: formData.propertyName,
        moveInDate: formData.moveInDate,
        moveOutDate: formData.moveOutDate,
        paymentType: formData.paymentType,
        nextPaymentDate: formData.nextPaymentDate,
        rentAmount: parseFloat(formData.rentAmount) || 0,
        deposit: parseFloat(formData.deposit) || 0,
        status: formData.status,
        notes: formData.notes.trim(),
        isOverdue: false,
        updatedAt: serverTimestamp()
      };

      const batch = writeBatch(db);

      if (isEdit) {
        // 更新现有租户
        const tenantRef = doc(db, 'tenants', tenant.id);
        batch.update(tenantRef, tenantData);
      } else {
        // 创建新租户
        tenantData.createdAt = serverTimestamp();
        tenantData.isDeleted = false;
        const newRef = doc(collection(db, 'tenants'));
        batch.set(newRef, tenantData);

        // 更新关联房屋状态为"已租"
        const propertyRef = doc(db, 'properties', formData.propertyId);
        batch.update(propertyRef, {
          status: 'rented',
          updatedAt: serverTimestamp()
        });
      }

      await batch.commit();
      showToastSuccess(isEdit ? '租户信息已更新' : '租户添加成功');
      navigation.goBack();
    } catch (error) {
      console.error('保存租户错误:', error);
      showToastError(isEdit ? '更新失败' : '添加失败');
    } finally {
      setLoading(false);
    }
  };

  // 渲染输入框
  const renderInput = (label, field, placeholder, keyboardType = 'default', multiline = false) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        placeholder={placeholder}
        value={formData[field]}
        onChangeText={(value) => updateField(field, value)}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
      />
    </View>
  );

  // 渲染日期选择器
  const renderDatePicker = (label, field) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => selectDate(field)}
      >
        <Ionicons name="calendar-outline" size={20} color="#6B7280" />
        <Text style={[styles.dateButtonText, formData[field] && styles.dateButtonTextFilled]}>
          {formData[field] || '选择日期'}
        </Text>
      </TouchableOpacity>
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
          {renderInput('姓名 *', 'name', '请输入租户姓名')}
          {renderInput('联系电话 *', 'phone', '请输入手机号码', 'phone-pad')}
          {renderInput('身份证号', 'idCard', '可选', 'default')}
          {renderInput('户籍地址', 'address', '可选', 'default', true)}
        </View>

        {/* 房屋信息 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>房屋信息</Text>
          {renderPicker('选择房屋 *', 'propertyId', [
            { value: '', label: '-- 请选择房屋 --' },
            ...properties.map(p => ({ value: p.id, label: p.name }))
          ])}
          {formData.propertyName ? (
            <View style={styles.infoDisplay}>
              <Text style={styles.infoLabel}>已选房屋：</Text>
              <Text style={styles.infoValue}>{formData.propertyName}</Text>
            </View>
          ) : null}
        </View>

        {/* 租期信息 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>租期信息</Text>
          {renderDatePicker('入住日期 *', 'moveInDate')}
          {renderDatePicker('到期日期', 'moveOutDate')}
          {renderPicker('付款方式', 'paymentType', [
            { value: 'monthly', label: '月付' },
            { value: 'quarterly', label: '季付' },
            { value: 'yearly', label: '年付' }
          ])}
          {renderDatePicker('下次付款日期', 'nextPaymentDate')}
        </View>

        {/* 费用信息 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>费用信息</Text>
          {renderInput('月租金 (元)', 'rentAmount', '根据房屋自动填充', 'numeric')}
          {renderInput('押金 (元)', 'deposit', '根据房屋自动填充', 'numeric')}
        </View>

        {/* 状态与备注 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>状态与备注</Text>
          {renderPicker('当前状态', 'status', [
            { value: 'active', label: '在住' },
            { value: 'movedOut', label: '已搬离' }
          ])}
          {renderInput('备注', 'notes', '其他说明信息', 'default', true)}
        </View>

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
                {isEdit ? '保存修改' : '添加租户'}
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
  inputMultiline: {
    paddingTop: 14,
    paddingBottom: 14,
    textAlignVertical: 'top',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F9FAFB',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginLeft: 12,
  },
  dateButtonTextFilled: {
    color: '#1F2937',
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
  infoDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 8,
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
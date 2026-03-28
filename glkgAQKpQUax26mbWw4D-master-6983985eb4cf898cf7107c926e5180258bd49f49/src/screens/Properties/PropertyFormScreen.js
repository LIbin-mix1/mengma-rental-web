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
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { showToastSuccess, showToastError } from '../../utils/toast';

export default function PropertyFormScreen({ navigation, route }) {
  const { userRole, hasPermission } = useAuth();
  const property = route.params?.property;
  const isEdit = !!property;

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

  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    area: '',
    unitPrice: '',
    floorFee: '',
    deposit: '',
    status: 'available',
    type: 'residential',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);

  // 编辑模式加载数据
  useEffect(() => {
    if (isEdit && property) {
      setFormData({
        name: property.name || '',
        address: property.address || '',
        area: property.area?.toString() || '',
        unitPrice: property.unitPrice?.toString() || '',
        floorFee: property.floorFee?.toString() || '',
        deposit: property.deposit?.toString() || '',
        status: property.status || 'available',
        type: property.type || 'residential',
        description: property.description || ''
      });
    }
  }, []);

  // 自动计算总价
  useEffect(() => {
    setCalculating(true);
    const timer = setTimeout(() => {
      const area = parseFloat(formData.area) || 0;
      const unitPrice = parseFloat(formData.unitPrice) || 0;
      const floorFee = parseFloat(formData.floorFee) || 0;
      const totalPrice = area * (unitPrice + floorFee);
      
      setFormData(prev => ({
        ...prev,
        totalPrice: totalPrice.toString()
      }));
      setCalculating(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [formData.area, formData.unitPrice, formData.floorFee]);

  // 更新表单字段
  const updateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 保存房屋
  const handleSave = async () => {
    // 验证必填字段
    if (!formData.name.trim()) {
      showToastError('请输入房屋名称');
      return;
    }
    if (!formData.area || parseFloat(formData.area) <= 0) {
      showToastError('请输入有效的面积');
      return;
    }
    if (!formData.unitPrice || parseFloat(formData.unitPrice) < 0) {
      showToastError('请输入有效的单价');
      return;
    }

    setLoading(true);
    try {
      const propertyData = {
        name: formData.name.trim(),
        address: formData.address.trim(),
        area: parseFloat(formData.area),
        unitPrice: parseFloat(formData.unitPrice),
        floorFee: parseFloat(formData.floorFee) || 0,
        deposit: parseFloat(formData.deposit) || 0,
        totalPrice: parseFloat(formData.totalPrice) || 0,
        status: formData.status,
        type: formData.type,
        description: formData.description.trim(),
        updatedAt: serverTimestamp()
      };

      if (isEdit) {
        // 更新现有房屋
        const propertyRef = doc(db, 'properties', property.id);
        await updateDoc(propertyRef, propertyData);
        showToastSuccess('房屋信息已更新');
      } else {
        // 创建新房屋
        propertyData.createdAt = serverTimestamp();
        propertyData.isDeleted = false;
        const newRef = doc(collection(db, 'properties'));
        await setDoc(newRef, propertyData);
        showToastSuccess('房屋添加成功');
      }

      navigation.goBack();
    } catch (error) {
      console.error('保存房屋错误:', error);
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
          {renderInput('房屋名称 *', 'name', '例如：阳光花园 3-201')}
          {renderInput('详细地址', 'address', '省市区街道门牌号', 'default', true)}
        </View>

        {/* 房屋类型与状态 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>类型与状态</Text>
          {renderPicker('房屋类型', 'type', [
            { value: 'residential', label: '住宅' },
            { value: 'commercial', label: '商铺' },
            { value: 'warehouse', label: '仓库' }
          ])}
          {renderPicker('当前状态', 'status', [
            { value: 'available', label: '待租' },
            { value: 'rented', label: '已租' },
            { value: 'maintenance', label: '维修中' }
          ])}
        </View>

        {/* 价格信息 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>价格信息</Text>
          {renderInput('面积 (㎡) *', 'area', '例如：80', 'numeric')}
          {renderInput('单价 (元/㎡)', 'unitPrice', '例如：50', 'numeric')}
          {renderInput('层高费 (元)', 'floorFee', '可选，例如：100', 'numeric')}
          
          <View style={styles.totalPriceDisplay}>
            <Text style={styles.totalPriceLabel}>总租金：</Text>
            {calculating ? (
              <ActivityIndicator size="small" color="#7C3AED" />
            ) : (
              <Text style={styles.totalPriceValue}>
                ¥{parseFloat(formData.totalPrice || 0).toLocaleString('zh-CN', { 
                  minimumFractionDigits: 2, 
                  maximumFractionDigits: 2 
                })}
              </Text>
            )}
          </View>
          
          {renderInput('押金 (元)', 'deposit', '可选，例如：2000', 'numeric')}
        </View>

        {/* 描述 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>补充说明</Text>
          {renderInput('描述', 'description', '房屋特点、配套设施等', 'default', true)}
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
                {isEdit ? '保存修改' : '添加房屋'}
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
  totalPriceDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  totalPriceLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  totalPriceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#7C3AED',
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
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Linking
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { showToastError } from '../../utils/toast';

export default function TenantDetailScreen({ route, navigation }) {
  const { tenant } = route.params;
  const [loading, setLoading] = useState(false);
  const { userRole } = useAuth();

  const canEdit = userRole === 'admin' || userRole === 'manager';

  const handleEdit = () => {
    navigation.navigate('TenantForm', { tenant });
  };

  const handleCall = () => {
    if (tenant?.phone) {
      Linking.openURL(`tel:${tenant.phone}`);
    }
  };

  if (!tenant) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="person-outline" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>租户信息不存在</Text>
        </View>
      </View>
    );
  }

  const getPaymentTypeText = (type) => {
    switch (type) {
      case 'monthly':
        return '月付';
      case 'quarterly':
        return '季付';
      case 'yearly':
        return '年付';
      default:
        return '未知';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '未设置';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
  };

  const isOverdue = tenant.isOverdue === true;

  return (
    <ScrollView style={styles.container}>
      {/* 头部信息 */}
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="person" size={40} color="#7C3AED" />
        </View>
        <Text style={styles.name}>{tenant.name}</Text>
        {isOverdue && (
          <View style={styles.overdueBadge}>
            <Ionicons name="warning" size={16} color="#fff" />
            <Text style={styles.overdueText}>已逾期</Text>
          </View>
        )}
      </View>

      {/* 详细信息 */}
      <View style={styles.infoCard}>
        {/* 联系方式 */}
        <View style={styles.contactSection}>
          <View style={styles.contactRow}>
            <Ionicons name="call-outline" size={20} color="#6B7280" />
            <Text style={styles.contactLabel}>联系电话</Text>
            <TouchableOpacity onPress={handleCall} style={styles.callButton}>
              <Ionicons name="call" size={20} color="#7C3AED" />
            </TouchableOpacity>
          </View>
          {tenant.phone && (
            <Text style={styles.contactValue}>{tenant.phone}</Text>
          )}
        </View>

        {tenant.address && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>居住地址</Text>
            <Text style={styles.sectionContent}>{tenant.address}</Text>
          </View>
        )}

        {/* 租赁信息 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>租赁信息</Text>
          
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>入住日期</Text>
              <Text style={styles.infoValue}>{formatDate(tenant.moveInDate)}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>退房日期</Text>
              <Text style={styles.infoValue}>{formatDate(tenant.moveOutDate)}</Text>
            </View>
          </View>
        </View>

        {/* 付款信息 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>付款信息</Text>
          
          <View style={styles.paymentRow}>
            <View style={styles.paymentItem}>
              <Text style={styles.paymentLabel}>付款方式</Text>
              <Text style={styles.paymentValue}>{getPaymentTypeText(tenant.paymentType)}</Text>
            </View>
            <View style={styles.paymentItem}>
              <Text style={styles.paymentLabel}>下次付款</Text>
              <Text style={[styles.paymentValue, isOverdue && styles.overdueValue]}>
                {formatDate(tenant.nextPaymentDate)}
              </Text>
            </View>
          </View>
        </View>

        {tenant.remarks && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>备注</Text>
            <Text style={styles.sectionContent}>{tenant.remarks}</Text>
          </View>
        )}
      </View>

      {/* 操作按钮 */}
      {canEdit && (
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={handleEdit}
          >
            <Ionicons name="create-outline" size={24} color="#fff" />
            <Text style={styles.actionButtonText}>编辑</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3E8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  overdueBadge: {
    flexDirection: 'row',
    backgroundColor: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    alignItems: 'center',
  },
  overdueText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  infoCard: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  contactSection: {
    marginBottom: 24,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactLabel: {
    fontSize: 15,
    color: '#6B7280',
    marginLeft: 8,
    flex: 1,
  },
  callButton: {
    padding: 8,
  },
  contactValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 28,
  },
  section: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 24,
  },
  infoRow: {
    flexDirection: 'row',
  },
  infoItem: {
    flex: 1,
  },
  infoDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 16,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  paymentRow: {
    flexDirection: 'row',
  },
  paymentItem: {
    flex: 1,
  },
  paymentLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  paymentValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  overdueValue: {
    color: '#DC2626',
  },
  actionSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#7C3AED',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  bottomPadding: {
    height: 40,
  },
});
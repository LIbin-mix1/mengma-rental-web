import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { showToastError } from '../../utils/toast';

export default function PropertyDetailScreen({ route, navigation }) {
  const { property } = route.params;
  const { userRole } = useAuth();

  const canEdit = userRole === 'admin' || userRole === 'manager';

  const handleEdit = () => {
    navigation.navigate('PropertyForm', { property });
  };

  if (!property) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="business-outline" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>房屋信息不存在</Text>
        </View>
      </View>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'rented':
        return '#10B981';
      case 'maintenance':
        return '#F59E0B';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'rented':
        return '已租';
      case 'maintenance':
        return '维修中';
      default:
        return '待租';
    }
  };

  const getTypeText = (type) => {
    switch (type) {
      case 'residential':
        return '住宅';
      case 'commercial':
        return '商铺';
      case 'warehouse':
        return '仓库';
      default:
        return '其他';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* 头部信息 */}
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="business" size={40} color="#7C3AED" />
        </View>
        <Text style={styles.name}>{property.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(property.status) }]}>
          <Text style={styles.statusText}>{getStatusText(property.status)}</Text>
        </View>
      </View>

      {/* 详细信息 */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>面积</Text>
            <Text style={styles.infoValue}>{property.area}㎡</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>类型</Text>
            <Text style={styles.infoValue}>{getTypeText(property.type)}</Text>
          </View>
        </View>

        <View style={styles.priceSection}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>单价</Text>
            <Text style={styles.priceValue}>¥{property.unitPrice}/㎡</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>月租金</Text>
            <Text style={styles.priceTotal}>¥{property.totalPrice}/月</Text>
          </View>
          {property.deposit > 0 && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>押金</Text>
              <Text style={styles.priceValue}>¥{property.deposit}</Text>
            </View>
          )}
        </View>

        {property.description && (
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>房屋描述</Text>
            <Text style={styles.description}>{property.description}</Text>
          </View>
        )}

        {property.floorFee && (
          <View style={styles.feeSection}>
            <Text style={styles.sectionTitle}>楼层费用</Text>
            <Text style={styles.feeText}>¥{property.floorFee}/层</Text>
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
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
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
  infoRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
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
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  priceSection: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 20,
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 15,
    color: '#6B7280',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  priceTotal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#7C3AED',
  },
  descriptionSection: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 24,
  },
  feeSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  feeText: {
    fontSize: 16,
    fontWeight: '600',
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
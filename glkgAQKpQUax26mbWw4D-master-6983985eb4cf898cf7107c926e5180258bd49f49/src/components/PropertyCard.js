import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * 房屋卡片组件
 */
export default function PropertyCard({ property, onPress, onEdit, onDelete, canEdit = false }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return { bg: '#D1FAE5', text: '#065F46', icon: 'checkmark-circle' };
      case 'rented':
        return { bg: '#DBEAFE', text: '#1E40AF', icon: 'people' };
      case 'maintenance':
        return { bg: '#FEF3C7', text: '#92400E', icon: 'construct' };
      default:
        return { bg: '#F3F4F6', text: '#374151', icon: 'help-circle' };
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'residential':
        return 'home';
      case 'commercial':
        return 'storefront';
      case 'warehouse':
        return 'warehouse';
      default:
        return 'business';
    }
  };

  const statusStyle = getStatusColor(property.status);
  const formatPrice = (price) => {
    if (!price) return '¥0';
    return `¥${parseFloat(price).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* 头部：类型图标和状态 */}
      <View style={styles.header}>
        <View style={styles.typeContainer}>
          <Ionicons name={getTypeIcon(property.type)} size={24} color="#7C3AED" />
          <Text style={styles.typeText}>
            {property.type === 'residential' ? '住宅' : 
             property.type === 'commercial' ? '商铺' : 
             property.type === 'warehouse' ? '仓库' : '其他'}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Ionicons name={statusStyle.icon} size={14} color={statusStyle.text} />
          <Text style={[styles.statusText, { color: statusStyle.text }]}>
            {property.status === 'available' ? '待租' : 
             property.status === 'rented' ? '已租' : 
             property.status === 'maintenance' ? '维修中' : '未知'}
          </Text>
        </View>
      </View>

      {/* 房屋名称 */}
      <Text style={styles.name} numberOfLines={1}>
        {property.name || '未命名房屋'}
      </Text>

      {/* 详细信息 */}
      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Ionicons name="expand" size={16} color="#6B7280" />
          <Text style={styles.detailText}>{property.area || 0}㎡</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="cash-outline" size={16} color="#6B7280" />
          <Text style={styles.detailText}>{formatPrice(property.unitPrice)}/㎡</Text>
        </View>
        {property.floorFee && (
          <View style={styles.detailItem}>
            <Ionicons name="layers-outline" size={16} color="#6B7280" />
            <Text style={styles.detailText}>层高费：{formatPrice(property.floorFee)}</Text>
          </View>
        )}
      </View>

      {/* 总价 */}
      <View style={styles.totalPriceContainer}>
        <Text style={styles.totalPriceLabel}>总租金：</Text>
        <Text style={styles.totalPrice}>{formatPrice(property.totalPrice)}</Text>
      </View>

      {/* 操作按钮 */}
      {canEdit && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              onEdit && onEdit(property);
            }}
          >
            <Ionicons name="create-outline" size={20} color="#7C3AED" />
            <Text style={styles.actionButtonText}>编辑</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={(e) => {
              e.stopPropagation();
              onDelete && onDelete(property);
            }}
          >
            <Ionicons name="trash-outline" size={20} color="#DC2626" />
            <Text style={[styles.actionButtonText, styles.deleteButtonText]}>删除</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  totalPriceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  totalPriceLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#7C3AED',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginLeft: 8,
  },
  deleteButton: {
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '500',
    marginLeft: 4,
  },
  deleteButtonText: {
    color: '#DC2626',
  },
});
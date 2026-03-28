import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, getDocs, query, where, updateDoc, doc, writeBatch } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { showToastSuccess, showToastError, showConfirmDialog } from '../../utils/toast';
import { checkAndUpdateAllTenantsOverdue } from '../../utils/paymentDueChecker';

export default function TenantListScreen({ navigation }) {
  const { userRole, hasPermission } = useAuth();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, active, overdue, movedOut

  const canEdit = hasPermission('manager');

  // 加载租户数据并执行逾期检测
  const loadTenants = async () => {
    try {
      setLoading(true);
      
      // 先执行逾期检测更新
      await checkAndUpdateAllTenantsOverdue();
      
      const snapshot = await getDocs(collection(db, 'tenants'));
      let items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // 过滤已删除的
      items = items.filter(item => !item.isDeleted);

      // 状态过滤
      if (filterStatus !== 'all') {
        if (filterStatus === 'overdue') {
          items = items.filter(item => item.isOverdue === true);
        } else if (filterStatus === 'active') {
          items = items.filter(item => item.status === 'active' && !item.isOverdue);
        } else if (filterStatus === 'movedOut') {
          items = items.filter(item => item.status === 'movedOut');
        }
      }

      // 搜索过滤
      if (searchTerm) {
        const lowerSearchTerm = searchTerm.toLowerCase();
        items = items.filter(item => 
          (item.name && item.name.toLowerCase().includes(lowerSearchTerm)) ||
          (item.phone && item.phone.includes(lowerSearchTerm)) ||
          (item.propertyName && item.propertyName.toLowerCase().includes(lowerSearchTerm))
        );
      }

      // 按逾期状态和到期日期排序
      items.sort((a, b) => {
        if (a.isOverdue && !b.isOverdue) return -1;
        if (!a.isOverdue && b.isOverdue) return 1;
        const dateA = new Date(a.moveOutDate || a.nextPaymentDate || 0);
        const dateB = new Date(b.moveOutDate || b.nextPaymentDate || 0);
        return dateA - dateB;
      });

      setTenants(items);
    } catch (error) {
      console.error('加载租户数据错误:', error);
      showToastError('加载失败，请重试');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTenants();
  }, [filterStatus]);

  // 下拉刷新
  const onRefresh = () => {
    setRefreshing(true);
    loadTenants();
  };

  // 删除租户
  const handleDelete = async (tenant) => {
    showConfirmDialog(
      '确认删除',
      `确定要删除租户"${tenant.name}"吗？同时会将关联房屋状态改回"待租"。`,
      async () => {
        try {
          const batch = writeBatch(db);
          
          // 软删除租户
          const tenantRef = doc(db, 'tenants', tenant.id);
          batch.update(tenantRef, {
            isDeleted: true,
            deletedAt: new Date().toISOString(),
            status: 'movedOut'
          });

          // 更新关联房屋状态
          if (tenant.propertyId) {
            const propertyRef = doc(db, 'properties', tenant.propertyId);
            batch.update(propertyRef, {
              status: 'available',
              updatedAt: new Date().toISOString()
            });
          }

          await batch.commit();
          showToastSuccess('租户已删除，房屋状态已更新');
          loadTenants();
        } catch (error) {
          console.error('删除租户错误:', error);
          showToastError('删除失败，请重试');
        }
      }
    );
  };

  // 编辑租户
  const handleEdit = (tenant) => {
    navigation.navigate('TenantForm', { tenant });
  };

  // 渲染过滤器
  const renderFilters = () => (
    <View style={styles.filterContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
      >
        {[
          { key: 'all', label: '全部' },
          { key: 'active', label: '正常' },
          { key: 'overdue', label: '逾期' },
          { key: 'movedOut', label: '已搬离' }
        ].map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterChip,
              filterStatus === filter.key && styles.filterChipActive
            ]}
            onPress={() => setFilterStatus(filter.key)}
          >
            <Text
              style={[
                styles.filterChipText,
                filterStatus === filter.key && styles.filterChipTextActive
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  // 渲染租户卡片
  const renderTenantCard = ({ item }) => {
    const isOverdue = item.isOverdue === true;
    const moveOutDate = item.moveOutDate ? new Date(item.moveOutDate) : null;
    const nextPaymentDate = item.nextPaymentDate ? new Date(item.nextPaymentDate) : null;
    
    const displayDate = moveOutDate || nextPaymentDate;
    const dateStr = displayDate ? displayDate.toLocaleDateString('zh-CN') : '未设置';

    return (
      <TouchableOpacity
        style={[styles.card, isOverdue && styles.cardOverdue]}
        onPress={() => navigation.navigate('TenantDetail', { tenant: item })}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.nameContainer}>
            <Text style={styles.name}>{item.name}</Text>
            {isOverdue && (
              <View style={styles.overdueBadge}>
                <Text style={styles.overdueText}>逾期</Text>
              </View>
            )}
          </View>
          <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>

        <View style={styles.cardContent}>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={16} color="#6B7280" />
            <Text style={styles.infoText}>{item.phone || '无电话'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="home-outline" size={16} color="#6B7280" />
            <Text style={styles.infoText}>{item.propertyName || '未关联房屋'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={16} color="#6B7280" />
            <Text style={styles.infoText}>
              {moveOutDate ? `到期：${dateStr}` : `下次付款：${dateStr}`}
            </Text>
          </View>
          {item.paymentType && (
            <View style={styles.infoRow}>
              <Ionicons name="cash-outline" size={16} color="#6B7280" />
              <Text style={styles.infoText}>{getPaymentTypeText(item.paymentType)}</Text>
            </View>
          )}
        </View>

        {canEdit && (
          <View style={styles.cardActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleEdit(item)}
            >
              <Ionicons name="create-outline" size={20} color="#7C3AED" />
              <Text style={styles.actionButtonText}>编辑</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={20} color="#DC2626" />
              <Text style={[styles.actionButtonText, styles.deleteButtonText]}>删除</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // 渲染空状态
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="people-outline" size={64} color="#D1D5DB" />
      <Text style={styles.emptyText}>暂无租户数据</Text>
      {canEdit && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('TenantForm')}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>添加租户</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* 搜索栏 */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="搜索姓名、电话或房屋"
            value={searchTerm}
            onChangeText={setSearchTerm}
            clearButtonMode="while-editing"
          />
        </View>
        {canEdit && (
          <TouchableOpacity
            style={styles.addButtonSmall}
            onPress={() => navigation.navigate('TenantForm')}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* 状态过滤器 */}
      {renderFilters()}

      {/* 租户列表 */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7C3AED" />
        </View>
      ) : (
        <FlatList
          data={tenants}
          renderItem={renderTenantCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#7C3AED']}
            />
          }
          ListEmptyComponent={renderEmpty}
        />
      )}
    </View>
  );
}

// 辅助函数
function getStatusStyle(status) {
  switch (status) {
    case 'active': return { backgroundColor: '#D1FAE5' };
    case 'movedOut': return { backgroundColor: '#F3F4F6' };
    default: return { backgroundColor: '#FEF3C7' };
  }
}

function getStatusText(status) {
  switch (status) {
    case 'active': return '在住';
    case 'movedOut': return '已搬离';
    default: return '未知';
  }
}

function getPaymentTypeText(type) {
  switch (type) {
    case 'monthly': return '月付';
    case 'quarterly': return '季付';
    case 'yearly': return '年付';
    default: return type;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 8,
  },
  addButtonSmall: {
    width: 48,
    height: 48,
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  filterContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterScroll: {
    paddingHorizontal: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#7C3AED',
  },
  filterChipText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingVertical: 16,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardOverdue: {
    borderWidth: 2,
    borderColor: '#FECACA',
    backgroundColor: '#FFFBFB',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  overdueBadge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  overdueText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
  },
  cardContent: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  deleteButton: {
    marginLeft: 'auto',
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 16,
    marginBottom: 24,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
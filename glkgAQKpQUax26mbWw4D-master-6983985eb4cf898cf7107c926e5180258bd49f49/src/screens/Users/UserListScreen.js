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
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, getDocs, query, updateDoc, doc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { showToastSuccess, showToastError, showConfirmDialog } from '../../utils/toast';

export default function UserListScreen({ navigation }) {
  const { user, userRole, hasPermission } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, active, pending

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

  // 加载用户数据
  const loadUsers = async () => {
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, 'users'));
      let items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // 过滤已删除的
      items = items.filter(item => !item.isDeleted);

      // 状态过滤
      if (filterStatus !== 'all') {
        items = items.filter(item => item.status === filterStatus);
      }

      // 搜索过滤
      if (searchTerm) {
        const lowerSearchTerm = searchTerm.toLowerCase();
        items = items.filter(item => 
          (item.email && item.email.toLowerCase().includes(lowerSearchTerm)) ||
          (item.name && item.name.toLowerCase().includes(lowerSearchTerm)) ||
          (item.role && item.role.toLowerCase().includes(lowerSearchTerm))
        );
      }

      // 按创建时间排序
      items.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB - dateA;
      });

      setUsers(items);
    } catch (error) {
      console.error('加载用户数据错误:', error);
      showToastError('加载失败，请重试');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [filterStatus]);

  // 下拉刷新
  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  // 删除用户
  const handleDelete = async (userItem) => {
    // 防止自删
    if (userItem.id === user?.uid) {
      showToastError('不能删除自己');
      return;
    }

    // 检查是否是唯一管理员
    if (userItem.role === 'admin') {
      const adminCount = users.filter(u => u.role === 'admin' && !u.isDeleted).length;
      if (adminCount <= 1) {
        showToastError('至少需要保留一名管理员');
        return;
      }
    }

    showConfirmDialog(
      '确认删除',
      `确定要删除用户"${userItem.email}"吗？此操作不可恢复。`,
      async () => {
        try {
          // 软删除
          const userRef = doc(db, 'users', userItem.id);
          await updateDoc(userRef, {
            isDeleted: true,
            deletedAt: new Date().toISOString(),
            status: 'inactive'
          });
          
          showToastSuccess('用户已删除');
          loadUsers();
        } catch (error) {
          console.error('删除用户错误:', error);
          showToastError('删除失败，请重试');
        }
      }
    );
  };

  // 编辑用户
  const handleEdit = (userItem) => {
    navigation.navigate('UserForm', { user: userItem });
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
          { key: 'pending', label: '待审核' }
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

  // 渲染用户卡片
  const renderUserCard = ({ item }) => {
    const isAdmin = item.role === 'admin';
    const isPending = item.status === 'pending';

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => handleEdit(item)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            <Ionicons 
              name={isAdmin ? 'shield-checkmark' : 'person'} 
              size={32} 
              color={isAdmin ? '#7C3AED' : '#6B7280'} 
            />
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.email}>{item.email}</Text>
            {item.name && (
              <Text style={styles.name}>{item.name}</Text>
            )}
            <View style={styles.metaRow}>
              <View style={[styles.roleBadge, getRoleStyle(item.role)]}>
                <Text style={styles.roleText}>{getRoleText(item.role)}</Text>
              </View>
              {isPending && (
                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingText}>待审核</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.createTime}>
            创建于：{new Date(item.createdAt).toLocaleDateString('zh-CN')}
          </Text>
          <View style={styles.actions}>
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
        </View>
      </TouchableOpacity>
    );
  };

  // 渲染空状态
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="people-outline" size={64} color="#D1D5DB" />
      <Text style={styles.emptyText}>暂无用户数据</Text>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('UserForm')}
      >
        <Ionicons name="add" size={20} color="#fff" />
        <Text style={styles.addButtonText}>添加用户</Text>
      </TouchableOpacity>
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
            placeholder="搜索邮箱、姓名或角色"
            value={searchTerm}
            onChangeText={setSearchTerm}
            clearButtonMode="while-editing"
          />
        </View>
        <TouchableOpacity
          style={styles.addButtonSmall}
          onPress={() => navigation.navigate('UserForm')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* 状态过滤器 */}
      {renderFilters()}

      {/* 用户列表 */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7C3AED" />
        </View>
      ) : (
        <FlatList
          data={users}
          renderItem={renderUserCard}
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
function getRoleStyle(role) {
  switch (role) {
    case 'admin': return { backgroundColor: '#DDD6FE' };
    case 'manager': return { backgroundColor: '#BBF7D0' };
    default: return { backgroundColor: '#E5E7EB' };
  }
}

function getRoleText(role) {
  switch (role) {
    case 'admin': return '管理员';
    case 'manager': return '经理';
    default: return '普通用户';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoContainer: {
    flex: 1,
  },
  email: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  name: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    marginRight: 8,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pendingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  pendingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D97706',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  createTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  deleteButton: {
    marginLeft: 16,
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
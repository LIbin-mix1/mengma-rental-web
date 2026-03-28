import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';

export default function HomeScreen({ navigation }) {
  const { user, userRole } = useAuth();
  const [stats, setStats] = useState({
    totalProperties: 0,
    rentedProperties: 0,
    totalTenants: 0,
    overdueTenants: 0
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // 获取房屋统计
      const propertiesRef = collection(db, 'properties');
      const propertiesSnapshot = await getDocs(propertiesRef);
      const totalProperties = propertiesSnapshot.size;
      const rentedProperties = propertiesSnapshot.docs.filter(
        doc => doc.data().status === 'rented'
      ).length;

      // 获取租户统计
      const tenantsRef = collection(db, 'tenants');
      const tenantsSnapshot = await getDocs(tenantsRef);
      const totalTenants = tenantsSnapshot.size;
      const overdueTenants = tenantsSnapshot.docs.filter(
        doc => doc.data().isOverdue === true
      ).length;

      setStats({
        totalProperties,
        rentedProperties,
        totalTenants,
        overdueTenants
      });
    } catch (error) {
      console.error('获取统计数据失败:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 6) return '夜深了';
    if (hour < 12) return '早上好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    return '晚上好';
  };

  const getRoleName = (role) => {
    const roles = {
      admin: '管理员',
      manager: '经理',
      user: '普通用户'
    };
    return roles[role] || '用户';
  };

  const StatCard = ({ icon, title, value, color, onPress }) => (
    <TouchableOpacity style={[styles.statCard, { borderLeftColor: color }]} onPress={onPress}>
      <View style={[styles.statIconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={28} color={color} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
    </TouchableOpacity>
  );

  const QuickAction = ({ icon, title, color, onPress, permission }) => {
    if (permission && !useAuth().hasPermission(permission)) {
      return null;
    }

    return (
      <TouchableOpacity style={styles.quickAction} onPress={onPress}>
        <View style={[styles.quickActionIcon, { backgroundColor: color + '20' }]}>
          <Ionicons name={icon} size={24} color={color} />
        </View>
        <Text style={styles.quickActionText}>{title}</Text>
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text style={styles.loadingText}>加载数据...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#7C3AED']} />
      }
    >
      {/* 头部问候 */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}，</Text>
          <Text style={styles.userName}>{user?.displayName || user?.email?.split('@')[0]}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{getRoleName(userRole)}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color="#7C3AED" />
          {stats.overdueTenants > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>{stats.overdueTenants}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* 统计卡片 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>数据统计</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="business"
            title="总房源"
            value={stats.totalProperties}
            color="#7C3AED"
            onPress={() => navigation.navigate('房屋')}
          />
          <StatCard
            icon="checkmark-circle"
            title="已出租"
            value={stats.rentedProperties}
            color="#10B981"
            onPress={() => navigation.navigate('房屋')}
          />
          <StatCard
            icon="people"
            title="租户数"
            value={stats.totalTenants}
            color="#3B82F6"
            onPress={() => navigation.navigate('租户')}
          />
          <StatCard
            icon="alert-circle"
            title="逾期缴费"
            value={stats.overdueTenants}
            color="#EF4444"
            onPress={() => navigation.navigate('租户')}
          />
        </View>
      </View>

      {/* 快捷操作 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>快捷操作</Text>
        <View style={styles.quickActions}>
          <QuickAction
            icon="add-circle"
            title="添加房屋"
            color="#7C3AED"
            permission="manager"
            onPress={() => navigation.navigate('房屋', { screen: 'PropertyForm' })}
          />
          <QuickAction
            icon="person-add"
            title="添加租户"
            color="#3B82F6"
            permission="manager"
            onPress={() => navigation.navigate('租户', { screen: 'TenantForm' })}
          />
          <QuickAction
            icon="search"
            title="查看房源"
            color="#10B981"
            onPress={() => navigation.navigate('房屋')}
          />
          <QuickAction
            icon="document-text"
            title="租户列表"
            color="#F59E0B"
            onPress={() => navigation.navigate('租户')}
          />
        </View>
      </View>

      {/* 逾期提醒 */}
      {stats.overdueTenants > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>逾期提醒</Text>
          <View style={styles.alertCard}>
            <View style={styles.alertHeader}>
              <Ionicons name="warning" size={24} color="#EF4444" />
              <Text style={styles.alertTitle}>有 {stats.overdueTenants} 位租户逾期未缴费</Text>
            </View>
            <Text style={styles.alertText}>请及时联系租户处理缴费事宜</Text>
            <TouchableOpacity
              style={styles.alertButton}
              onPress={() => navigation.navigate('租户')}
            >
              <Text style={styles.alertButtonText}>查看详情</Text>
              <Ionicons name="arrow-forward" size={16} color="#DC2626" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* 底部信息 */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>蒙马商管公司租赁系统 v1.0.0</Text>
        <Text style={styles.footerText}>© 2024 蒙马商管公司租赁系统</Text>
      </View>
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
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#7C3AED',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  greeting: {
    fontSize: 16,
    color: '#6B7280',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 4,
  },
  roleBadge: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  roleText: {
    color: '#7C3AED',
    fontSize: 12,
    fontWeight: '600',
  },
  notificationButton: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 4,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  statsGrid: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    borderLeftWidth: 4,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  quickAction: {
    width: '25%',
    alignItems: 'center',
    paddingVertical: 16,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  alertCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#DC2626',
    marginLeft: 12,
    flex: 1,
  },
  alertText: {
    fontSize: 14,
    color: '#991B1B',
    marginBottom: 16,
    lineHeight: 20,
  },
  alertButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  alertButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
    marginTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
});
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// 认证相关屏幕
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import LogoutButton from '../components/LogoutButton';

// 主应用屏幕
import HomeScreen from '../screens/Home/HomeScreen';
import PropertyListScreen from '../screens/Properties/PropertyListScreen';
import PropertyFormScreen from '../screens/Properties/PropertyFormScreen';
import PropertyDetailScreen from '../screens/Properties/PropertyDetailScreen';
import TenantListScreen from '../screens/Tenants/TenantListScreen';
import TenantFormScreen from '../screens/Tenants/TenantFormScreen';
import TenantDetailScreen from '../screens/Tenants/TenantDetailScreen';
import UserListScreen from '../screens/Users/UserListScreen';
import UserFormScreen from '../screens/Users/UserFormScreen';

// 组件
import PermissionGuard from '../components/PermissionGuard';

// 上下文
import { useAuth } from '../contexts/AuthContext';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

// 底部标签导航
function MainTabs() {
  const { user, hasPermission } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === '首页') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === '房屋') {
            iconName = focused ? 'business' : 'business-outline';
          } else if (route.name === '租户') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === '我的') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#7C3AED',
        tabBarInactiveTintColor: '#9CA3AF',
        headerShown: true,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
      })}
    >
      <Tab.Screen 
        name="首页" 
        component={HomeScreen}
        options={{ title: '蒙马商管公司租赁系统' }}
      />
      <Tab.Screen 
        name="房屋" 
        component={PropertyStack}
        options={{ title: '房屋管理' }}
      />
      <Tab.Screen 
        name="租户" 
        component={TenantStack}
        options={{ title: '租户管理' }}
      />
      <Tab.Screen 
        name="我的" 
        component={ProfileStack}
        options={{ title: '个人中心' }}
      />
    </Tab.Navigator>
  );
}

// 房屋导航栈
function PropertyStack() {
  const { hasPermission } = useAuth();
  const canWrite = hasPermission('manager');

  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="PropertyList" 
        component={PropertyListScreen} 
        options={({ navigation }) => ({
          title: '房屋管理',
          headerRight: () => canWrite ? (
            <Ionicons
              name="add-circle"
              size={28}
              color="#7C3AED"
              style={{ marginRight: 16 }}
              onPress={() => navigation.navigate('PropertyForm')}
            />
          ) : null
        })}
      />
      <Stack.Screen 
        name="PropertyForm" 
        component={PropertyFormScreen} 
        options={{ title: '房屋信息' }}
      />
      <Stack.Screen 
        name="PropertyDetail" 
        component={PropertyDetailScreen} 
        options={{ title: '房屋详情' }}
      />
    </Stack.Navigator>
  );
}

// 租户导航栈
function TenantStack() {
  const { hasPermission } = useAuth();
  const canWrite = hasPermission('manager');

  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="TenantList" 
        component={TenantListScreen} 
        options={({ navigation }) => ({
          title: '租户管理',
          headerRight: () => canWrite ? (
            <Ionicons
              name="add-circle"
              size={28}
              color="#7C3AED"
              style={{ marginRight: 16 }}
              onPress={() => navigation.navigate('TenantForm')}
            />
          ) : null
        })}
      />
      <Stack.Screen 
        name="TenantForm" 
        component={TenantFormScreen} 
        options={{ title: '租户信息' }}
      />
      <Stack.Screen 
        name="TenantDetail" 
        component={TenantDetailScreen} 
        options={{ title: '租户详情' }}
      />
    </Stack.Navigator>
  );
}

// 个人中心导航栈
function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: '个人中心' }}
      />
      <Stack.Screen 
        name="UserList" 
        component={UserListScreen} 
        options={{ title: '用户管理' }}
      />
      <Stack.Screen 
        name="UserForm" 
        component={UserFormScreen} 
        options={{ title: '用户信息' }}
      />
    </Stack.Navigator>
  );
}

// 个人资料页面
function ProfileScreen({ navigation }) {
  const { user, userRole, logout, hasPermission } = useAuth();

  const getRoleName = (role) => {
    const roles = {
      admin: '管理员',
      manager: '经理',
      user: '普通用户'
    };
    return roles[role] || '未知';
  };

  return (
    <View style={styles.profileContainer}>
      <View style={styles.profileHeader}>
        <Ionicons name="person-circle" size={80} color="#7C3AED" />
        <Text style={styles.userName}>{user?.displayName || user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{getRoleName(userRole)}</Text>
        </View>
      </View>

      <View style={styles.menuSection}>
        {hasPermission('admin') && (
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('UserList')}
          >
            <Ionicons name="people" size={24} color="#7C3AED" />
            <Text style={styles.menuText}>用户管理</Text>
            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="settings-outline" size={24} color="#7C3AED" />
          <Text style={styles.menuText}>设置</Text>
          <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="help-circle-outline" size={24} color="#7C3AED" />
          <Text style={styles.menuText}>帮助与支持</Text>
          <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
        </TouchableOpacity>
      </View>

      <View style={styles.logoutSection}>
        <LogoutButton />
      </View>
    </View>
  );
}

// 认证导航栈
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// 主应用导航 - 带权限守卫
function AppWithAuth() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

// 样式
const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAF5FF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#7C3AED',
  },
  profileContainer: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  profileHeader: {
    backgroundColor: '#fff',
    padding: 32,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
  },
  roleBadge: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  roleText: {
    color: '#7C3AED',
    fontSize: 14,
    fontWeight: '600',
  },
  menuSection: {
    backgroundColor: '#fff',
    marginTop: 16,
    paddingBottom: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 16,
  },
  logoutSection: {
    marginTop: 32,
    paddingHorizontal: 20,
  },
});

export default AppWithAuth;
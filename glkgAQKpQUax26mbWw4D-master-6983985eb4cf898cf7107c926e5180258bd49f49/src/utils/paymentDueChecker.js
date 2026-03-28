import { collection, getDocs, query, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * 租户付款逾期检测工具
 */

// 付款方式常量
export const PAYMENT_TYPES = {
  MONTHLY: 'monthly',    // 月付
  QUARTERLY: 'quarterly', // 季付
  YEARLY: 'yearly'       // 年付
};

// 计算下次付款日期
export function calculateNextPaymentDate(currentDate, paymentType) {
  const date = new Date(currentDate);
  
  switch (paymentType) {
    case PAYMENT_TYPES.MONTHLY:
      date.setMonth(date.getMonth() + 1);
      break;
    case PAYMENT_TYPES.QUARTERLY:
      date.setMonth(date.getMonth() + 3);
      break;
    case PAYMENT_TYPES.YEARLY:
      date.setFullYear(date.getFullYear() + 1);
      break;
    default:
      date.setMonth(date.getMonth() + 1);
  }
  
  return date.toISOString();
}

// 检查是否逾期
export function isOverdue(nextPaymentDate) {
  if (!nextPaymentDate) return false;
  
  const today = new Date();
  const dueDate = new Date(nextPaymentDate);
  
  // 如果今天超过了下次付款日期，则为逾期
  return today > dueDate;
}

// 获取逾期天数
export function getOverdueDays(nextPaymentDate) {
  if (!nextPaymentDate) return 0;
  
  const today = new Date();
  const dueDate = new Date(nextPaymentDate);
  
  if (today <= dueDate) return 0;
  
  const diffTime = Math.abs(today - dueDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * 检测并更新所有租户的逾期状态
 * @returns {Promise<{updated: number, overdue: number}>}
 */
export async function checkAndUpdateAllTenantsOverdue() {
  try {
    const tenantsRef = collection(db, 'tenants');
    const snapshot = await getDocs(tenantsRef);
    
    let updatedCount = 0;
    let overdueCount = 0;
    
    for (const tenantDoc of snapshot.docs) {
      const tenantData = tenantDoc.data();
      const nextPaymentDate = tenantData.nextPaymentDate;
      
      if (!nextPaymentDate) continue;
      
      const overdue = isOverdue(nextPaymentDate);
      const currentOverdueStatus = tenantData.isOverdue || false;
      
      // 如果状态发生变化，则更新
      if (overdue !== currentOverdueStatus) {
        const tenantRef = doc(db, 'tenants', tenantDoc.id);
        await updateDoc(tenantRef, {
          isOverdue: overdue,
          overdueDays: overdue ? getOverdueDays(nextPaymentDate) : 0,
          updatedAt: new Date().toISOString()
        });
        updatedCount++;
        
        if (overdue) {
          overdueCount++;
        }
      } else if (overdue) {
        // 即使状态没变，也更新逾期天数
        const tenantRef = doc(db, 'tenants', tenantDoc.id);
        await updateDoc(tenantRef, {
          overdueDays: getOverdueDays(nextPaymentDate),
          updatedAt: new Date().toISOString()
        });
        overdueCount++;
      }
    }
    
    return {
      success: true,
      updated: updatedCount,
      overdue: overdueCount,
      total: snapshot.size
    };
  } catch (error) {
    console.error('逾期检测错误:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 获取逾期租户统计
 */
export async function getOverdueStats() {
  try {
    const tenantsRef = collection(db, 'tenants');
    const q = query(tenantsRef, where('isOverdue', '==', true));
    const snapshot = await getDocs(q);
    
    return {
      success: true,
      count: snapshot.size,
      tenants: snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    };
  } catch (error) {
    console.error('获取逾期统计错误:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

export default {
  PAYMENT_TYPES,
  calculateNextPaymentDate,
  isOverdue,
  getOverdueDays,
  checkAndUpdateAllTenantsOverdue,
  getOverdueStats
};
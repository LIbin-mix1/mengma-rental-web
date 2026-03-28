import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, orderBy, limit as limitQuery } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * 通用 Firestore 集合数据获取 Hook
 * @param {string} collectionName - 集合名称
 * @param {Object} options - 配置选项
 * @param {Array} options.filters - 过滤条件 [{field, operator, value}]
 * @param {string} options.orderByField - 排序字段
 * @param {string} options.orderDirection - 排序方向 ('asc' | 'desc')
 * @param {number} options.limit - 限制数量
 * @param {Array} options.dependencies - 依赖项，变化时重新获取数据
 */
export function useCollection(collectionName, options = {}) {
  const {
    filters = [],
    orderByField = 'createdAt',
    orderDirection = 'desc',
    limit: limitCount,
    dependencies = []
  } = options;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      let q = query(collection(db, collectionName));

      // 应用过滤条件
      for (const filter of filters) {
        const { field, operator, value } = filter;
        if (value !== undefined && value !== null) {
          q = query(q, where(field, operator, value));
        }
      }

      // 应用排序
      if (orderByField) {
        q = query(q, orderBy(orderByField, orderDirection));
      }

      // 应用限制
      if (limitCount) {
        q = query(q, limitQuery(limitCount));
      }

      const snapshot = await getDocs(q);
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setData(items);
    } catch (err) {
      console.error(`获取${collectionName}数据错误:`, err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, dependencies);

  return {
    data,
    loading,
    error,
    refetch: fetchData
  };
}

/**
 * 带搜索功能的集合 Hook
 * @param {string} collectionName - 集合名称
 * @param {string} searchField - 搜索字段
 * @param {string} searchTerm - 搜索词
 */
export function useSearchableCollection(collectionName, searchField, searchTerm) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        let q = query(collection(db, collectionName));
        
        // 注意：Firestore 不支持模糊搜索，这里获取全部数据后在客户端过滤
        // 对于大数据集，建议使用 Algolia 等第三方搜索服务
        const snapshot = await getDocs(q);
        let items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // 客户端搜索过滤
        if (searchTerm) {
          const lowerSearchTerm = searchTerm.toLowerCase();
          items = items.filter(item => {
            const fieldValue = item[searchField];
            return fieldValue && fieldValue.toLowerCase().includes(lowerSearchTerm);
          });
        }

        setData(items);
      } catch (err) {
        console.error(`搜索${collectionName}数据错误:`, err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [collectionName, searchField, searchTerm]);

  return {
    data,
    loading,
    error
  };
}

export default {
  useCollection,
  useSearchableCollection
};
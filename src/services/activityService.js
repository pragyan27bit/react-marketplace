import { collection, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

const ACTIVITY_COLLECTION = 'activityLogs';

/**
 * Log an activity action.
 * @param {string} userId
 * @param {string} actionType - CREATE_PRODUCT | UPDATE_PRODUCT | MARK_SOLD | SHOW_INTEREST
 * @param {string} details - Human-readable description
 * @param {string} productId - Optional product reference
 */
export const logActivity = async (userId, actionType, details, productId = null) => {
  await addDoc(collection(db, ACTIVITY_COLLECTION), {
    userId,
    actionType,
    details,
    productId,
    timestamp: serverTimestamp(),
  });
};

/**
 * Get activity logs for a user.
 */
export const getUserActivityLogs = async (userId, maxLogs = 20) => {
  const q = query(
    collection(db, ACTIVITY_COLLECTION),
    where('userId', '==', userId),
    orderBy('timestamp', 'desc'),
    limit(maxLogs)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

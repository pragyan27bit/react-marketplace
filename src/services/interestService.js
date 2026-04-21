import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  doc,
} from 'firebase/firestore';
import { db } from './firebase';

const INTERESTS_COLLECTION = 'interests';

/**
 * Show interest in a product.
 */
export const showInterest = async (userId, userName, userPhoto, productId, productTitle, sellerId) => {
  // Check if already interested
  const existing = await getUserInterestForProduct(userId, productId);
  if (existing) {
    throw new Error('You have already shown interest in this product.');
  }

  const docRef = await addDoc(collection(db, INTERESTS_COLLECTION), {
    userId,
    userName,
    userPhoto: userPhoto || '',
    productId,
    productTitle,
    sellerId,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

/**
 * Remove interest from a product.
 */
export const removeInterest = async (interestId) => {
  await deleteDoc(doc(db, INTERESTS_COLLECTION, interestId));
};

/**
 * Check if user already showed interest in a product.
 */
export const getUserInterestForProduct = async (userId, productId) => {
  const q = query(
    collection(db, INTERESTS_COLLECTION),
    where('userId', '==', userId),
    where('productId', '==', productId)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

/**
 * Get all interests for a specific product (for the seller to see).
 */
export const getInterestsForProduct = async (productId) => {
  const q = query(
    collection(db, INTERESTS_COLLECTION),
    where('productId', '==', productId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

/**
 * Get all interests by a specific user.
 */
export const getInterestsByUser = async (userId) => {
  const q = query(
    collection(db, INTERESTS_COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

/**
 * Get total interest count for a seller's products.
 */
export const getInterestCountForSeller = async (sellerId) => {
  const q = query(
    collection(db, INTERESTS_COLLECTION),
    where('sellerId', '==', sellerId)
  );
  const snapshot = await getDocs(q);
  return snapshot.size;
};

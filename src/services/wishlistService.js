import {
  collection,
  addDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  doc,
} from 'firebase/firestore';
import { db } from './firebase';

const WISHLIST_COLLECTION = 'wishlist';

/**
 * Add a product to user's wishlist.
 */
export const addToWishlist = async (userId, productId) => {
  const existing = await getWishlistItem(userId, productId);
  if (existing) return existing.id;

  const docRef = await addDoc(collection(db, WISHLIST_COLLECTION), {
    userId,
    productId,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

/**
 * Remove a product from user's wishlist.
 */
export const removeFromWishlist = async (wishlistId) => {
  await deleteDoc(doc(db, WISHLIST_COLLECTION, wishlistId));
};

/**
 * Check if a product is in user's wishlist.
 */
export const getWishlistItem = async (userId, productId) => {
  const q = query(
    collection(db, WISHLIST_COLLECTION),
    where('userId', '==', userId),
    where('productId', '==', productId)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

/**
 * Get all wishlist items for a user.
 */
export const getUserWishlist = async (userId) => {
  const q = query(
    collection(db, WISHLIST_COLLECTION),
    where('userId', '==', userId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

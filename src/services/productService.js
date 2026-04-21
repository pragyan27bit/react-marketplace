import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const PRODUCTS_COLLECTION = 'products';
const PAGE_SIZE = 12;

/**
 * Create a new product listing.
 */
export const createProduct = async (productData) => {
  const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
    ...productData,
    status: 'Available',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

/**
 * Get a single product by ID.
 */
export const getProduct = async (productId) => {
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  const snapshot = await getDoc(docRef);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() };
  }
  return null;
};

/**
 * Get products with filters, search, and pagination.
 */
export const getProducts = async (filters = {}, lastDoc = null) => {
  let q;
  const constraints = [];

  // Category filter
  if (filters.category && filters.category !== 'All') {
    constraints.push(where('category', '==', filters.category));
  }

  // Condition filter
  if (filters.condition && filters.condition !== 'All') {
    constraints.push(where('condition', '==', filters.condition));
  }

  // Status filter
  if (filters.status) {
    constraints.push(where('status', '==', filters.status));
  }

  // Order by createdAt descending
  constraints.push(orderBy('createdAt', 'desc'));

  // Pagination
  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  constraints.push(limit(filters.pageSize || PAGE_SIZE));

  q = query(collection(db, PRODUCTS_COLLECTION), ...constraints);
  const snapshot = await getDocs(q);

  const products = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  const lastVisible = snapshot.docs[snapshot.docs.length - 1] || null;

  return { products, lastVisible, hasMore: snapshot.docs.length === (filters.pageSize || PAGE_SIZE) };
};

/**
 * Get products by seller ID.
 */
export const getProductsBySeller = async (sellerId) => {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where('sellerId', '==', sellerId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

/**
 * Update a product.
 */
export const updateProduct = async (productId, data) => {
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

/**
 * Mark a product as sold.
 */
export const markProductSold = async (productId) => {
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  await updateDoc(docRef, {
    status: 'Sold',
    updatedAt: serverTimestamp(),
  });
};

/**
 * Search products by title (client-side filtering after fetch).
 * Firestore doesn't support full-text search natively.
 */
export const searchProducts = async (searchTerm) => {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  const snapshot = await getDocs(q);
  const allProducts = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  if (!searchTerm) return allProducts;

  const term = searchTerm.toLowerCase();
  return allProducts.filter(
    (p) =>
      p.title?.toLowerCase().includes(term) ||
      p.description?.toLowerCase().includes(term)
  );
};

/**
 * Automatically seeds the database with default products if it's empty.
 */
export const seedInitialProducts = async () => {
  try {
    const response = await fetch('https://fakestoreapi.com/products?limit=10');
    const apiProducts = await response.json();
    
    for (const p of apiProducts) {
      let cat = 'Other';
      if (p.category === 'electronics') cat = 'Electronics';
      if (p.category === "men's clothing" || p.category === "women's clothing") cat = 'Fashion';
      
      await addDoc(collection(db, PRODUCTS_COLLECTION), {
        title: p.title,
        description: p.description,
        price: Math.round(p.price * 80),
        category: cat,
        condition: 'New',
        images: [p.image],
        sellerId: 'SYSTEM_SEEDER',
        sellerName: 'MarketHub Official',
        status: 'Available',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('Failed to auto-seed initial products:', error);
  }
};

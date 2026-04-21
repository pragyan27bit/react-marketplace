import { useState, useEffect, useCallback, useRef } from 'react';
import { getProducts, searchProducts, seedInitialProducts } from '../services/productService';

/**
 * Custom hook for fetching products with filters, search, and pagination.
 */
export const useProducts = (filters = {}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const lastDocRef = useRef(null);
  const isInitialMount = useRef(true);

  const fetchProducts = useCallback(async (activeFilters, isLoadMore = false) => {
    try {
      setLoading(true);
      setError(null);

      if (activeFilters.search) {
        const results = await searchProducts(activeFilters.search);
        // Apply client-side filters for price range
        let filtered = results;
        if (activeFilters.minPrice) {
          filtered = filtered.filter((p) => p.price >= Number(activeFilters.minPrice));
        }
        if (activeFilters.maxPrice) {
          filtered = filtered.filter((p) => p.price <= Number(activeFilters.maxPrice));
        }
        if (activeFilters.category && activeFilters.category !== 'All') {
          filtered = filtered.filter((p) => p.category === activeFilters.category);
        }
        if (activeFilters.condition && activeFilters.condition !== 'All') {
          filtered = filtered.filter((p) => p.condition === activeFilters.condition);
        }
        setProducts(filtered);
        setHasMore(false);
      } else {
        const lastDoc = isLoadMore ? lastDocRef.current : null;
        const result = await getProducts(activeFilters, lastDoc);

        // Apply client-side price filter
        let filtered = result.products;
        if (activeFilters.minPrice) {
          filtered = filtered.filter((p) => p.price >= Number(activeFilters.minPrice));
        }
        if (activeFilters.maxPrice) {
          filtered = filtered.filter((p) => p.price <= Number(activeFilters.maxPrice));
        }

        if (isLoadMore) {
          setProducts((prev) => [...prev, ...filtered]);
        } else {
          setProducts(filtered);
          
          // Auto-seed if database is completely empty on initial load
          if (filtered.length === 0 && !activeFilters.search && !activeFilters.category && !activeFilters.condition && !activeFilters.minPrice && !activeFilters.maxPrice && isInitialMount.current) {
            seedInitialProducts().then(() => {
              // Wait a bit for Firestore to process, then refresh
              setTimeout(() => {
                getProducts(activeFilters, null).then((seedResult) => {
                  setProducts(seedResult.products);
                  lastDocRef.current = seedResult.lastVisible;
                  setHasMore(seedResult.hasMore);
                });
              }, 1500);
            });
          }
        }
        lastDocRef.current = result.lastVisible;
        setHasMore(result.hasMore);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadInitialProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        if (filters.search) {
          const results = await searchProducts(filters.search);
          let filtered = results;
          if (filters.minPrice) {
            filtered = filtered.filter((p) => p.price >= Number(filters.minPrice));
          }
          if (filters.maxPrice) {
            filtered = filtered.filter((p) => p.price <= Number(filters.maxPrice));
          }
          if (filters.category && filters.category !== 'All') {
            filtered = filtered.filter((p) => p.category === filters.category);
          }
          if (filters.condition && filters.condition !== 'All') {
            filtered = filtered.filter((p) => p.condition === filters.condition);
          }
          setProducts(filtered);
          setHasMore(false);
          return;
        }

        const result = await getProducts(filters, null);
        let filtered = result.products;
        if (filters.minPrice) {
          filtered = filtered.filter((p) => p.price >= Number(filters.minPrice));
        }
        if (filters.maxPrice) {
          filtered = filtered.filter((p) => p.price <= Number(filters.maxPrice));
        }

        setProducts(filtered);
        lastDocRef.current = result.lastVisible;
        setHasMore(result.hasMore);

        if (filtered.length === 0 && !filters.search && !filters.category && !filters.condition && !filters.minPrice && !filters.maxPrice && isInitialMount.current) {
          seedInitialProducts().then(() => {
            setTimeout(() => {
              getProducts(filters, null).then((seedResult) => {
                setProducts(seedResult.products);
                lastDocRef.current = seedResult.lastVisible;
                setHasMore(seedResult.hasMore);
              });
            }, 1500);
          });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (isInitialMount.current) {
      isInitialMount.current = false;
    }
    lastDocRef.current = null;
    void loadInitialProducts();
  }, [fetchProducts, filters]);

  const loadMore = useCallback(() => {
    if (hasMore && !loading) {
      void fetchProducts(filters, true);
    }
  }, [hasMore, loading, fetchProducts, filters]);

  const refresh = useCallback(() => {
    lastDocRef.current = null;
    void fetchProducts(filters, false);
  }, [fetchProducts, filters]);

  return { products, loading, error, hasMore, loadMore, refresh };
};

import { useState, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight, TrendingUp, Package, ShieldCheck, Zap } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import FilterBar from '../components/FilterBar';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import { useProducts } from '../hooks/useProducts';
import { useAuth } from '../context/useAuth';
import './Home.css';

const Home = () => {
  const MotionDiv = motion.div;
  const MotionAside = motion.aside;
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const searchQuery = searchParams.get('search') || '';

  const [filters, setFilters] = useState({
    category: 'All',
    condition: 'All',
    minPrice: '',
    maxPrice: '',
  });

  const [showFilters, setShowFilters] = useState(false);

  const activeFilters = useMemo(() => ({
    ...filters,
    search: searchQuery,
  }), [filters, searchQuery]);

  const { products, loading, error, hasMore, loadMore } = useProducts(activeFilters);

  const handleHeroSearch = useCallback((e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const query = formData.get('search')?.trim();
    if (query) {
      setSearchParams({ search: query });
    } else {
      setSearchParams({});
    }
  }, [setSearchParams]);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-bg-shapes">
          <div className="hero-shape shape-1" />
          <div className="hero-shape shape-2" />
          <div className="hero-shape shape-3" />
        </div>
        <div className="hero-content">
          <MotionDiv
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="hero-badge">
              <Zap size={14} />
              Trusted Marketplace
            </span>
            <h1 className="hero-title">
              Buy & Sell with <span className="gradient-text">Confidence</span>
            </h1>
            <p className="hero-subtitle">
              Discover amazing deals on electronics, fashion, books and more. List your products and reach buyers instantly.
            </p>

            <form className="hero-search-form" onSubmit={handleHeroSearch}>
              <Search size={20} className="hero-search-icon" />
              <input
                type="text"
                name="search"
                placeholder="What are you looking for?"
                defaultValue={searchQuery}
                id="hero-search-input"
              />
              <button type="submit" className="hero-search-btn" id="hero-search-btn">
                Search
              </button>
            </form>

            <div className="hero-stats">
              <div className="hero-stat">
                <TrendingUp size={18} />
                <span>Live Listings</span>
              </div>
              <div className="hero-stat">
                <Package size={18} />
                <span>Fast Deals</span>
              </div>
              <div className="hero-stat">
                <ShieldCheck size={18} />
                <span>Verified Sellers</span>
              </div>
            </div>
          </MotionDiv>
        </div>
      </section>

      {/* Main Content */}
      <section className="main-content">
        <div className="content-container">
          {/* Section Header */}
          <div className="section-header">
            <div>
              <h2 className="section-title">
                {filters.search ? `Results for "${filters.search}"` : 'Latest Products'}
              </h2>
              <p className="section-subtitle">
                {filters.search ? `Showing matching products` : 'Fresh listings from our sellers'}
              </p>
            </div>
            <button
              className="toggle-filters-btn"
              onClick={() => setShowFilters(!showFilters)}
              id="toggle-filters-btn"
            >
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>

          <div className="content-grid">
            {/* Filters Sidebar */}
            {showFilters && (
              <MotionAside
                className="filters-sidebar"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
              >
                <FilterBar filters={filters} setFilters={setFilters} />
              </MotionAside>
            )}

            {/* Products Grid */}
            <div className="products-section">
              {error && (
                <div className="error-message">
                  <p>⚠️ {error}</p>
                </div>
              )}

              {loading && products.length === 0 ? (
                <ProductGridSkeleton count={8} />
              ) : products.length === 0 ? (
                <div className="empty-state">
                  <Package size={48} />
                  <h3>No products found</h3>
                  <p>Try adjusting your filters or search terms</p>
                  {isAuthenticated && (
                    <Link to="/create" className="btn-primary" id="empty-create-btn">
                      List a Product
                    </Link>
                  )}
                </div>
              ) : (
                <>
                  <div className="product-grid">
                    {products.map((product, index) => (
                      <ProductCard key={product.id} product={product} index={index} />
                    ))}
                  </div>

                  {hasMore && (
                    <div className="load-more-wrapper">
                      <button
                        className="btn-load-more"
                        onClick={loadMore}
                        disabled={loading}
                        id="load-more-btn"
                      >
                        {loading ? 'Loading...' : 'Load More'}
                        {!loading && <ArrowRight size={16} />}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

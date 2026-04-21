import './SkeletonLoader.css';

export const ProductCardSkeleton = () => (
  <div className="skeleton-card">
    <div className="skeleton-image skeleton-pulse" />
    <div className="skeleton-content">
      <div className="skeleton-line skeleton-pulse" style={{ width: '40%', height: '10px' }} />
      <div className="skeleton-line skeleton-pulse" style={{ width: '80%', height: '14px' }} />
      <div className="skeleton-line skeleton-pulse" style={{ width: '100%', height: '10px' }} />
      <div className="skeleton-line skeleton-pulse" style={{ width: '60%', height: '10px' }} />
      <div className="skeleton-footer">
        <div className="skeleton-line skeleton-pulse" style={{ width: '35%', height: '18px' }} />
        <div className="skeleton-line skeleton-pulse" style={{ width: '25%', height: '10px' }} />
      </div>
    </div>
  </div>
);

export const ProductDetailSkeleton = () => (
  <div className="skeleton-detail">
    <div className="skeleton-detail-image skeleton-pulse" />
    <div className="skeleton-detail-info">
      <div className="skeleton-line skeleton-pulse" style={{ width: '30%', height: '12px' }} />
      <div className="skeleton-line skeleton-pulse" style={{ width: '70%', height: '24px' }} />
      <div className="skeleton-line skeleton-pulse" style={{ width: '25%', height: '28px' }} />
      <div className="skeleton-line skeleton-pulse" style={{ width: '100%', height: '12px' }} />
      <div className="skeleton-line skeleton-pulse" style={{ width: '100%', height: '12px' }} />
      <div className="skeleton-line skeleton-pulse" style={{ width: '80%', height: '12px' }} />
      <div className="skeleton-line skeleton-pulse" style={{ width: '50%', height: '40px', marginTop: '1rem' }} />
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="product-grid">
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Tag } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatPrice, truncateText, timeAgo } from '../utils/helpers';
import './ProductCard.css';

const ProductCard = ({ product, index = 0 }) => {
  const MotionDiv = motion.div;
  const mainImage = product.images?.[0] || 'https://via.placeholder.com/400x300?text=No+Image';

  return (
    <MotionDiv
      className="product-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -4 }}
    >
      <Link to={`/product/${product.id}`} className="card-link" id={`product-card-${product.id}`}>
        <div className="card-image-wrapper">
          <img src={mainImage} alt={product.title} className="card-image" loading="lazy" />
          <div className="card-image-overlay" />
          <div className="card-badge-top">
            <StatusBadge status={product.status} />
          </div>
          {product.condition && (
            <span className={`condition-badge ${product.condition.toLowerCase()}`}>
              {product.condition}
            </span>
          )}
        </div>

        <div className="card-content">
          <div className="card-category">
            <Tag size={12} />
            {product.category}
          </div>
          <h3 className="card-title">{truncateText(product.title, 48)}</h3>
          <p className="card-description">{truncateText(product.description, 70)}</p>

          <div className="card-footer">
            <span className="card-price">{formatPrice(product.price)}</span>
            <span className="card-time">{timeAgo(product.createdAt)}</span>
          </div>

          <div className="card-seller">
            <span className="seller-label">by {product.sellerName || 'Unknown'}</span>
          </div>
        </div>
      </Link>
    </MotionDiv>
  );
};

export default ProductCard;

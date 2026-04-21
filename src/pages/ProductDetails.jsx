import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, Share2, MessageCircle, Edit, CheckCircle, Tag, User as UserIcon } from 'lucide-react';
import ImageGallery from '../components/ImageGallery';
import StatusBadge from '../components/StatusBadge';
import { ProductDetailSkeleton } from '../components/SkeletonLoader';
import { useAuth } from '../context/useAuth';
import { getProduct } from '../services/productService';
import { showInterest, getUserInterestForProduct, getInterestsForProduct } from '../services/interestService';
import { addToWishlist, removeFromWishlist, getWishlistItem } from '../services/wishlistService';
import { logActivity } from '../services/activityService';
import { markProductSold } from '../services/productService';
import { formatPrice, timeAgo } from '../utils/helpers';
import toast from 'react-hot-toast';
import './ProductDetails.css';

const ProductDetails = () => {
  const MotionDiv = motion.div;
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [interested, setInterested] = useState(null);
  const [wishlistItem, setWishlistItem] = useState(null);
  const [interestCount, setInterestCount] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      const data = await getProduct(id);
      setProduct(data);
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (!currentUser || !id) return;
    const checkStatus = async () => {
      const interest = await getUserInterestForProduct(currentUser.uid, id);
      setInterested(interest);
      const wl = await getWishlistItem(currentUser.uid, id);
      setWishlistItem(wl);
      const interests = await getInterestsForProduct(id);
      setInterestCount(interests.length);
    };
    checkStatus();
  }, [currentUser, id]);

  const isOwner = useMemo(() => currentUser && product?.sellerId === currentUser.uid, [currentUser, product]);

  const handleInterest = useCallback(async () => {
    if (!isAuthenticated) return toast.error('Please login to show interest');
    if (isOwner) return toast.error("You can't show interest in your own product");
    setActionLoading(true);
    try {
      await showInterest(currentUser.uid, currentUser.displayName, currentUser.photoURL, id, product.title, product.sellerId);
      await logActivity(currentUser.uid, 'SHOW_INTEREST', `Showed interest in "${product.title}"`, id);
      const i = await getUserInterestForProduct(currentUser.uid, id);
      setInterested(i);
      setInterestCount((c) => c + 1);
      toast.success('Interest shown! Seller has been notified.');
    } catch (error) { toast.error(error.message); }
    finally { setActionLoading(false); }
  }, [isAuthenticated, isOwner, currentUser, id, product]);

  const handleWishlist = useCallback(async () => {
    if (!isAuthenticated) return toast.error('Please login to save products');
    setActionLoading(true);
    try {
      if (wishlistItem) {
        await removeFromWishlist(wishlistItem.id);
        setWishlistItem(null);
        toast.success('Removed from wishlist');
      } else {
        const wlId = await addToWishlist(currentUser.uid, id);
        setWishlistItem({ id: wlId });
        toast.success('Added to wishlist');
      }
    } catch { toast.error('Failed to update wishlist'); }
    finally { setActionLoading(false); }
  }, [isAuthenticated, wishlistItem, currentUser, id]);

  const handleMarkSold = useCallback(async () => {
    setActionLoading(true);
    try {
      await markProductSold(id);
      await logActivity(currentUser.uid, 'MARK_SOLD', `Marked "${product.title}" as sold`, id);
      setProduct((p) => ({ ...p, status: 'Sold' }));
      toast.success('Product marked as sold!');
    } catch { toast.error('Failed to mark as sold'); }
    finally { setActionLoading(false); }
  }, [currentUser, id, product]);

  const handleShare = useCallback(() => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  }, []);

  if (loading) return <div className="detail-page"><ProductDetailSkeleton /></div>;
  if (!product) return <div className="detail-page"><div className="empty-state"><h3>Product not found</h3><Link to="/" className="btn-primary">Go Home</Link></div></div>;

  return (
    <div className="detail-page">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <button className="back-btn" onClick={() => navigate(-1)} id="back-btn"><ArrowLeft size={18} /> Back</button>
        <div className="detail-grid">
          <div className="detail-gallery"><ImageGallery images={product.images} /></div>
          <div className="detail-info">
            <div className="detail-meta-top">
              <span className="detail-category"><Tag size={14} />{product.category}</span>
              <StatusBadge status={product.status} />
            </div>
            <h1 className="detail-title">{product.title}</h1>
            <p className="detail-price">{formatPrice(product.price)}</p>
            <div className="detail-condition"><span className={`condition-tag ${product.condition?.toLowerCase()}`}>{product.condition}</span><span className="detail-date">Listed {timeAgo(product.createdAt)}</span></div>
            <div className="detail-description"><h3>Description</h3><p>{product.description}</p></div>
            <div className="detail-seller-card">
              <div className="seller-info"><UserIcon size={16} /><span>Sold by <strong>{product.sellerName}</strong></span></div>
              {interestCount > 0 && <span className="interest-count">{interestCount} interested</span>}
            </div>
            <div className="detail-actions">
              {isOwner ? (
                <>
                  <Link to={`/edit/${id}`} className="btn-primary" id="edit-product-btn"><Edit size={16} /> Edit Listing</Link>
                  {product.status !== 'Sold' && <button className="btn-secondary" onClick={handleMarkSold} disabled={actionLoading} id="mark-sold-btn"><CheckCircle size={16} /> Mark as Sold</button>}
                </>
              ) : (
                <>
                  {!interested && product.status === 'Available' && <button className="btn-primary" onClick={handleInterest} disabled={actionLoading} id="interest-btn"><MessageCircle size={16} /> {actionLoading ? 'Processing...' : "I'm Interested"}</button>}
                  {interested && <button className="btn-interested-done" disabled><CheckCircle size={16} /> Interest Shown</button>}
                </>
              )}
              <button className={`btn-icon ${wishlistItem ? 'wishlisted' : ''}`} onClick={handleWishlist} disabled={actionLoading} id="wishlist-btn"><Heart size={18} fill={wishlistItem ? 'currentColor' : 'none'} /></button>
              <button className="btn-icon" onClick={handleShare} id="share-btn"><Share2 size={18} /></button>
            </div>
          </div>
        </div>
      </MotionDiv>
    </div>
  );
};

export default ProductDetails;

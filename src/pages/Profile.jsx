import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, Save, Package, Heart, Eye } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { updateUserProfile } from '../services/authService';
import { uploadFile } from '../services/storageService';
import { getProductsBySeller } from '../services/productService';
import { getInterestsByUser } from '../services/interestService';
import { getUserWishlist } from '../services/wishlistService';
import { getProduct } from '../services/productService';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';
import './Profile.css';

const Profile = () => {
  const MotionDiv = motion.div;
  const { currentUser, userProfile, refreshProfile } = useAuth();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef(null);

  const tabs = ['listings', 'wishlist', 'interested'];
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'listings');
  const [editName, setEditName] = useState(userProfile?.name || '');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [listings, setListings] = useState([]);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [interestedProducts, setInterestedProducts] = useState([]);
  const [tabLoading, setTabLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    const fetchTabData = async () => {
      setTabLoading(true);
      try {
        if (activeTab === 'listings') {
          const data = await getProductsBySeller(currentUser.uid);
          setListings(data);
        } else if (activeTab === 'wishlist') {
          const wl = await getUserWishlist(currentUser.uid);
          const products = await Promise.all(wl.map((w) => getProduct(w.productId)));
          setWishlistProducts(products.filter(Boolean));
        } else if (activeTab === 'interested') {
          const interests = await getInterestsByUser(currentUser.uid);
          const products = await Promise.all(interests.map((i) => getProduct(i.productId)));
          setInterestedProducts(products.filter(Boolean));
        }
      } catch (error) {
        console.error('Error fetching tab data:', error);
      }
      setTabLoading(false);
    };
    fetchTabData();
  }, [currentUser, activeTab]);

  const handleSaveName = useCallback(async () => {
    if (!editName.trim()) return toast.error('Name cannot be empty');
    setSaving(true);
    try {
      await updateUserProfile(currentUser.uid, { name: editName.trim() });
      await refreshProfile();
      setEditing(false);
      toast.success('Name updated!');
    } catch { toast.error('Failed to update name'); }
    finally { setSaving(false); }
  }, [editName, currentUser, refreshProfile]);

  const handlePhotoUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    try {
      const url = await uploadFile(file, `avatars/${currentUser.uid}/${Date.now()}_${file.name}`);
      await updateUserProfile(currentUser.uid, { photoURL: url });
      await refreshProfile();
      toast.success('Photo updated!');
    } catch { toast.error('Failed to upload photo'); }
    finally { setSaving(false); }
  }, [currentUser, refreshProfile]);

  const avatarUrl = userProfile?.photoURL || currentUser?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.displayName || 'U')}&background=6366f1&color=fff&size=128`;

  const getTabProducts = () => {
    if (activeTab === 'listings') return listings;
    if (activeTab === 'wishlist') return wishlistProducts;
    return interestedProducts;
  };

  const tabProducts = getTabProducts();

  return (
    <div className="profile-page">
      <MotionDiv initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div className="profile-header-card">
          <div className="profile-avatar-section">
            <div className="profile-avatar-wrapper">
              <img src={avatarUrl} alt="Profile" className="profile-avatar" />
              <button className="avatar-edit-btn" onClick={() => fileInputRef.current?.click()} disabled={saving} id="avatar-upload-btn">
                <Camera size={16} />
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
            </div>
          </div>
          <div className="profile-info">
            {editing ? (
              <div className="name-edit-row">
                <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="name-edit-input" id="edit-name-input" />
                <button className="btn-sm-primary" onClick={handleSaveName} disabled={saving} id="save-name-btn"><Save size={14} /> Save</button>
                <button className="btn-sm-secondary" onClick={() => { setEditing(false); setEditName(userProfile?.name || ''); }}>Cancel</button>
              </div>
            ) : (
              <div className="name-display-row">
                <h1>{userProfile?.name || currentUser?.displayName || 'User'}</h1>
                <button className="btn-sm-secondary" onClick={() => setEditing(true)} id="edit-name-trigger">Edit</button>
              </div>
            )}
            <p className="profile-email">{currentUser?.email}</p>
          </div>
        </div>

        <div className="profile-tabs">
          {tabs.map((tab) => (
            <button key={tab} className={`profile-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)} id={`tab-${tab}`}>
              {tab === 'listings' && <Package size={16} />}
              {tab === 'wishlist' && <Heart size={16} />}
              {tab === 'interested' && <Eye size={16} />}
              <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
            </button>
          ))}
        </div>

        <div className="profile-tab-content">
          {tabLoading ? (
            <ProductGridSkeleton count={4} />
          ) : tabProducts.length === 0 ? (
            <div className="empty-state">
              <Package size={40} />
              <h3>No {activeTab} yet</h3>
              <p>{activeTab === 'listings' ? 'Start by creating your first listing!' : `Products you ${activeTab === 'wishlist' ? 'save' : 'show interest in'} will appear here.`}</p>
              {activeTab === 'listings' && <Link to="/create" className="btn-primary">Create Listing</Link>}
            </div>
          ) : (
            <div className="product-grid">{tabProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
          )}
        </div>
      </MotionDiv>
    </div>
  );
};

export default Profile;

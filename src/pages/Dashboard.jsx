import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, CheckCircle, Users, Plus, TrendingUp, Activity, DownloadCloud } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { getProductsBySeller, createProduct } from '../services/productService';
import { getInterestCountForSeller } from '../services/interestService';
import { getUserActivityLogs } from '../services/activityService';
import { getActionMeta, timeAgo } from '../utils/helpers';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard = () => {
  const MotionDiv = motion.div;
  const { currentUser } = useAuth();
  const [listings, setListings] = useState([]);
  const [interestCount, setInterestCount] = useState(0);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [products, interests, logs] = await Promise.all([
          getProductsBySeller(currentUser.uid),
          getInterestCountForSeller(currentUser.uid),
          getUserActivityLogs(currentUser.uid, 15),
        ]);
        setListings(products);
        setInterestCount(interests);
        setActivityLogs(logs);
      } catch (error) { console.error('Dashboard fetch error:', error); }
      setLoading(false);
    };
    fetchData();
  }, [currentUser]);

  const totalListings = listings.length;
  const soldCount = useMemo(() => listings.filter((p) => p.status === 'Sold').length, [listings]);
  const availableCount = useMemo(() => listings.filter((p) => p.status === 'Available').length, [listings]);

  const handleSeedProducts = async () => {
    setSeeding(true);
    const toastId = toast.loading('Fetching products from FakeStoreAPI...');
    try {
      const response = await fetch('https://fakestoreapi.com/products?limit=10');
      const apiProducts = await response.json();
      
      let count = 0;
      for (const p of apiProducts) {
        let cat = 'Other';
        if (p.category === 'electronics') cat = 'Electronics';
        if (p.category === "men's clothing" || p.category === "women's clothing") cat = 'Fashion';
        
        await createProduct({
          title: p.title,
          description: p.description,
          price: Math.round(p.price * 80),
          category: cat,
          condition: 'New',
          images: [p.image],
          sellerId: currentUser.uid,
          sellerName: currentUser.displayName || 'API Seeded Seller'
        });
        count++;
      }
      
      toast.success(`Successfully added ${count} products!`, { id: toastId });
      const updatedProducts = await getProductsBySeller(currentUser.uid);
      setListings(updatedProducts);
    } catch (error) {
      console.error('Seed error:', error);
      toast.error('Failed to seed products', { id: toastId });
    }
    setSeeding(false);
  };

  const stats = [
    { label: 'Total Listings', value: totalListings, icon: Package, color: '#6366f1' },
    { label: 'Available', value: availableCount, icon: TrendingUp, color: '#22c55e' },
    { label: 'Sold', value: soldCount, icon: CheckCircle, color: '#ef4444' },
    { label: 'Interested Buyers', value: interestCount, icon: Users, color: '#a855f7' },
  ];

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="dashboard-page">
      <MotionDiv initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back, {currentUser?.displayName || 'User'}!</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button onClick={handleSeedProducts} disabled={seeding} className="btn-secondary">
              <DownloadCloud size={18} /> {seeding ? 'Seeding...' : 'Fetch API Products'}
            </button>
            <Link to="/create" className="btn-primary" id="dash-create-btn"><Plus size={18} /> New Listing</Link>
          </div>
        </div>

        <div className="stats-grid">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <div className="stat-icon-wrapper" style={{ background: `${stat.color}15` }}>
                <stat.icon size={22} style={{ color: stat.color }} />
              </div>
              <div className="stat-content">
                <span className="stat-value">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-header-row"><h2><Activity size={18} /> Recent Activity</h2></div>
            {activityLogs.length === 0 ? (
              <div className="empty-mini"><p>No activity yet. Start by listing a product!</p></div>
            ) : (
              <div className="activity-timeline">
                {activityLogs.map((log) => {
                  const meta = getActionMeta(log.actionType);
                  return (
                    <div key={log.id} className="activity-item">
                      <div className="activity-dot" style={{ background: meta.color }} />
                      <div className="activity-content">
                        <span className="activity-label" style={{ color: meta.color }}>{meta.label}</span>
                        <span className="activity-detail">{log.details}</span>
                        <span className="activity-time">{timeAgo(log.timestamp)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <div className="card-header-row"><h2><Package size={18} /> Your Listings</h2><Link to="/profile" className="view-all-link">View all</Link></div>
            {listings.length === 0 ? (
              <div className="empty-mini"><p>No listings yet.</p><Link to="/create" className="btn-primary">Create Listing</Link></div>
            ) : (
              <div className="mini-listing-list">
                {listings.slice(0, 5).map((p) => (
                  <Link key={p.id} to={`/product/${p.id}`} className="mini-listing-item">
                    <img src={p.images?.[0] || 'https://via.placeholder.com/60'} alt={p.title} className="mini-listing-img" />
                    <div className="mini-listing-info">
                      <span className="mini-listing-title">{p.title}</span>
                      <span className={`mini-status status-${p.status?.toLowerCase()}`}>{p.status}</span>
                    </div>
                    <span className="mini-listing-price">₹{p.price}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </MotionDiv>
    </div>
  );
};

export default Dashboard;

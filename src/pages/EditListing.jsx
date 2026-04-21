import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, X, Plus } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { getProduct, updateProduct } from '../services/productService';
import { uploadMultipleFiles } from '../services/storageService';
import { logActivity } from '../services/activityService';
import { CATEGORIES } from '../utils/helpers';
import toast from 'react-hot-toast';
import './CreateListing.css';

const EditListing = () => {
  const MotionDiv = motion.div;
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [existingImages, setExistingImages] = useState([]);
  const [newImageFiles, setNewImageFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', price: '', category: 'Electronics', condition: 'New' });

  useEffect(() => {
    const fetchProduct = async () => {
      const p = await getProduct(id);
      if (!p || p.sellerId !== currentUser?.uid) { toast.error('Unauthorized'); navigate('/'); return; }
      setForm({ title: p.title, description: p.description, price: String(p.price), category: p.category, condition: p.condition });
      setExistingImages(p.images || []);
      setLoading(false);
    };
    fetchProduct();
  }, [id, currentUser, navigate]);

  const handleChange = useCallback((e) => { setForm((prev) => ({ ...prev, [e.target.name]: e.target.value })); }, []);

  const handleImageSelect = useCallback((e) => {
    const files = Array.from(e.target.files);
    const total = existingImages.length + newImageFiles.length + files.length;
    if (total > 5) { toast.error('Maximum 5 images'); return; }
    setNewImageFiles((prev) => [...prev, ...files]);
    setNewPreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  }, [existingImages, newImageFiles]);

  const removeExistingImage = useCallback((idx) => { setExistingImages((prev) => prev.filter((_, i) => i !== idx)); }, []);
  const removeNewImage = useCallback((idx) => {
    setNewImageFiles((prev) => prev.filter((_, i) => i !== idx));
    setNewPreviews((prev) => { URL.revokeObjectURL(prev[idx]); return prev.filter((_, i) => i !== idx); });
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.price) return toast.error('Please fill in all fields');
    if (existingImages.length + newImageFiles.length === 0) return toast.error('Add at least one image');
    setSaving(true);
    try {
      let newUrls = [];
      if (newImageFiles.length > 0) { newUrls = await uploadMultipleFiles(newImageFiles, `products/${currentUser.uid}`, setUploadProgress); }
      const allImages = [...existingImages, ...newUrls];
      await updateProduct(id, { title: form.title, description: form.description, price: Number(form.price), category: form.category, condition: form.condition, images: allImages });
      await logActivity(currentUser.uid, 'UPDATE_PRODUCT', `Updated "${form.title}"`, id);
      toast.success('Product updated!');
      navigate(`/product/${id}`);
    } catch (error) { toast.error('Failed to update: ' + error.message); }
    finally { setSaving(false); setUploadProgress(0); }
  }, [form, existingImages, newImageFiles, currentUser, id, navigate]);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  const categories = CATEGORIES.filter((c) => c !== 'All');
  const totalImages = existingImages.length + newImageFiles.length;

  return (
    <div className="create-page">
      <MotionDiv className="create-container" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="create-header"><h1>Edit Listing</h1><p>Update your product details</p></div>
        <form onSubmit={handleSubmit} className="create-form">
          <div className="form-section">
            <h2>Product Images</h2>
            <div className="image-upload-area">
              {existingImages.map((url, idx) => (<div key={`e-${idx}`} className="image-preview-item"><img src={url} alt={`Existing ${idx + 1}`} /><button type="button" className="remove-image-btn" onClick={() => removeExistingImage(idx)}><X size={14} /></button></div>))}
              {newPreviews.map((preview, idx) => (<div key={`n-${idx}`} className="image-preview-item"><img src={preview} alt={`New ${idx + 1}`} /><button type="button" className="remove-image-btn" onClick={() => removeNewImage(idx)}><X size={14} /></button></div>))}
              {totalImages < 5 && <button type="button" className="add-image-btn" onClick={() => fileInputRef.current?.click()}><Plus size={24} /><span>Add</span></button>}
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageSelect} style={{ display: 'none' }} />
            </div>
          </div>
          <div className="form-section">
            <h2>Product Details</h2>
            <div className="form-group"><label htmlFor="title">Title *</label><input type="text" id="title" name="title" value={form.title} onChange={handleChange} required /></div>
            <div className="form-group"><label htmlFor="description">Description *</label><textarea id="description" name="description" value={form.description} onChange={handleChange} rows={4} required /></div>
            <div className="form-row">
              <div className="form-group"><label htmlFor="price">Price (₹) *</label><input type="number" id="price" name="price" value={form.price} onChange={handleChange} min="1" required /></div>
              <div className="form-group"><label htmlFor="category">Category</label><select id="category" name="category" value={form.category} onChange={handleChange}>{categories.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
              <div className="form-group"><label htmlFor="condition">Condition</label><select id="condition" name="condition" value={form.condition} onChange={handleChange}><option value="New">New</option><option value="Used">Used</option></select></div>
            </div>
          </div>
          {saving && uploadProgress > 0 && <div className="upload-progress"><div className="progress-bar"><div className="progress-fill" style={{ width: `${uploadProgress}%` }} /></div><span>{Math.round(uploadProgress)}%</span></div>}
          <button type="submit" className="btn-primary submit-btn" disabled={saving} id="edit-submit-btn"><Upload size={18} /> {saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      </MotionDiv>
    </div>
  );
};

export default EditListing;

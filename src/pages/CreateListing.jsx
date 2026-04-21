import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, X, Plus } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { createProduct } from '../services/productService';
import { uploadMultipleFiles } from '../services/storageService';
import { logActivity } from '../services/activityService';
import { CATEGORIES } from '../utils/helpers';
import toast from 'react-hot-toast';
import './CreateListing.css';

const CreateListing = () => {
  const MotionDiv = motion.div;
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', price: '', category: 'Electronics', condition: 'New',
  });

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleImageSelect = useCallback((e) => {
    const files = Array.from(e.target.files);
    if (imageFiles.length + files.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    setImageFiles((prev) => [...prev, ...files]);
    const newPreviews = files.map((f) => URL.createObjectURL(f));
    setImagePreviews((prev) => [...prev, ...newPreviews]);
  }, [imageFiles]);

  const removeImage = useCallback((index) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.price) return toast.error('Please fill in all required fields');
    if (Number(form.price) <= 0) return toast.error('Price must be greater than 0');
    if (imageFiles.length === 0) return toast.error('Please add at least one image');
    setLoading(true);
    try {
      const imageUrls = await uploadMultipleFiles(imageFiles, `products/${currentUser.uid}`, setUploadProgress);
      const productId = await createProduct({
        title: form.title, description: form.description, price: Number(form.price),
        category: form.category, condition: form.condition, images: imageUrls,
        sellerId: currentUser.uid, sellerName: currentUser.displayName || 'User',
      });
      await logActivity(currentUser.uid, 'CREATE_PRODUCT', `Listed "${form.title}"`, productId);
      toast.success('Product listed successfully!');
      navigate(`/product/${productId}`);
    } catch (error) { toast.error('Failed to create listing: ' + error.message); }
    finally { setLoading(false); setUploadProgress(0); }
  }, [form, imageFiles, currentUser, navigate]);

  const categories = CATEGORIES.filter((c) => c !== 'All');

  return (
    <div className="create-page">
      <MotionDiv className="create-container" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div className="create-header"><h1>List a Product</h1><p>Fill in the details to create your listing</p></div>
        <form onSubmit={handleSubmit} className="create-form">
          <div className="form-section">
            <h2>Product Images</h2>
            <div className="image-upload-area">
              {imagePreviews.map((preview, idx) => (
                <div key={idx} className="image-preview-item">
                  <img src={preview} alt={`Preview ${idx + 1}`} />
                  <button type="button" className="remove-image-btn" onClick={() => removeImage(idx)}><X size={14} /></button>
                </div>
              ))}
              {imageFiles.length < 5 && (
                <button type="button" className="add-image-btn" onClick={() => fileInputRef.current?.click()}>
                  <Plus size={24} /><span>Add Image</span>
                </button>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageSelect} style={{ display: 'none' }} id="image-file-input" />
            </div>
            <p className="form-hint">Upload up to 5 images. First image will be the cover.</p>
          </div>
          <div className="form-section">
            <h2>Product Details</h2>
            <div className="form-group"><label htmlFor="title">Title *</label><input type="text" id="title" name="title" value={form.title} onChange={handleChange} placeholder="e.g., iPhone 15 Pro Max 256GB" required /></div>
            <div className="form-group"><label htmlFor="description">Description *</label><textarea id="description" name="description" value={form.description} onChange={handleChange} placeholder="Describe your product in detail..." rows={4} required /></div>
            <div className="form-row">
              <div className="form-group"><label htmlFor="price">Price (₹) *</label><input type="number" id="price" name="price" value={form.price} onChange={handleChange} placeholder="0" min="1" required /></div>
              <div className="form-group"><label htmlFor="category">Category</label><select id="category" name="category" value={form.category} onChange={handleChange}>{categories.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
              <div className="form-group"><label htmlFor="condition">Condition</label><select id="condition" name="condition" value={form.condition} onChange={handleChange}><option value="New">New</option><option value="Used">Used</option></select></div>
            </div>
          </div>
          {loading && uploadProgress > 0 && (
            <div className="upload-progress"><div className="progress-bar"><div className="progress-fill" style={{ width: `${uploadProgress}%` }} /></div><span>{Math.round(uploadProgress)}% uploaded</span></div>
          )}
          <button type="submit" className="btn-primary submit-btn" disabled={loading} id="create-submit-btn">
            {loading ? <><Upload size={18} /> Publishing...</> : <><Upload size={18} /> Publish Listing</>}
          </button>
        </form>
      </MotionDiv>
    </div>
  );
};

export default CreateListing;

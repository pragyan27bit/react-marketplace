import { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import './ImageGallery.css';

const ImageGallery = ({ images = [] }) => {
  const MotionImg = motion.img;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const validImages = useMemo(() => {
    return images.length > 0 ? images : ['https://via.placeholder.com/600x600?text=No+Image'];
  }, [images]);

  const handleMouseMove = useCallback((e) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  }, [zoomed]);

  return (
    <div className="image-gallery">
      <div
        className={`gallery-main ${zoomed ? 'zoomed' : ''}`}
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        <MotionImg
          key={selectedIndex}
          src={validImages[selectedIndex]}
          alt={`Product image ${selectedIndex + 1}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="gallery-main-image"
          style={
            zoomed
              ? {
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: 'scale(2)',
                }
              : {}
          }
          loading="lazy"
        />
      </div>

      {validImages.length > 1 && (
        <div className="gallery-thumbnails">
          {validImages.map((img, idx) => (
            <button
              key={idx}
              className={`thumbnail ${idx === selectedIndex ? 'active' : ''}`}
              onClick={() => setSelectedIndex(idx)}
              id={`gallery-thumb-${idx}`}
            >
              <img src={img} alt={`Thumbnail ${idx + 1}`} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageGallery;

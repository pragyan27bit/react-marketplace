/**
 * Format a Firestore timestamp to a readable date string.
 */
export const formatDate = (timestamp) => {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Format a Firestore timestamp to a relative time string.
 */
export const timeAgo = (timestamp) => {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const seconds = Math.floor((new Date() - date) / 1000);

  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
    }
  }
  return 'Just now';
};

/**
 * Format price to currency string.
 */
export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

/**
 * Truncate text to a max length.
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Get activity action label and color.
 */
export const getActionMeta = (actionType) => {
  const map = {
    CREATE_PRODUCT: { label: 'Listed a Product', color: '#22c55e', icon: 'plus-circle' },
    UPDATE_PRODUCT: { label: 'Updated a Product', color: '#3b82f6', icon: 'edit' },
    MARK_SOLD: { label: 'Marked as Sold', color: '#ef4444', icon: 'check-circle' },
    SHOW_INTEREST: { label: 'Showed Interest', color: '#a855f7', icon: 'heart' },
  };
  return map[actionType] || { label: actionType, color: '#6b7280', icon: 'activity' };
};

/**
 * Product categories.
 */
export const CATEGORIES = [
  'All',
  'Electronics',
  'Fashion',
  'Books',
  'Home & Garden',
  'Sports',
  'Vehicles',
  'Services',
  'Other',
];

/**
 * Product conditions.
 */
export const CONDITIONS = ['All', 'New', 'Used'];

import { useMemo, useCallback } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, CONDITIONS } from '../utils/helpers';
import './FilterBar.css';

const FilterBar = ({ filters, setFilters }) => {
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category && filters.category !== 'All') count++;
    if (filters.condition && filters.condition !== 'All') count++;
    if (filters.minPrice) count++;
    if (filters.maxPrice) count++;
    return count;
  }, [filters]);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, [setFilters]);

  const clearFilters = useCallback(() => {
    setFilters({
      category: 'All',
      condition: 'All',
      minPrice: '',
      maxPrice: '',
      search: '',
    });
  }, [setFilters]);

  return (
    <div className="filter-bar">
      <div className="filter-header">
        <div className="filter-title">
          <SlidersHorizontal size={18} />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="filter-count">{activeFilterCount}</span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button className="clear-filters-btn" onClick={clearFilters} id="clear-filters-btn">
            <X size={14} />
            Clear all
          </button>
        )}
      </div>

      <div className="filter-groups">
        <div className="filter-group">
          <label className="filter-label">Category</label>
          <div className="filter-chips">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`filter-chip ${filters.category === cat ? 'active' : ''}`}
                onClick={() => updateFilter('category', cat)}
                id={`filter-category-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label">Condition</label>
          <div className="filter-chips">
            {CONDITIONS.map((cond) => (
              <button
                key={cond}
                className={`filter-chip ${filters.condition === cond ? 'active' : ''}`}
                onClick={() => updateFilter('condition', cond)}
                id={`filter-condition-${cond.toLowerCase()}`}
              >
                {cond}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label">Price Range (₹)</label>
          <div className="price-inputs">
            <input
              type="number"
              placeholder="Min"
              value={filters.minPrice || ''}
              onChange={(e) => updateFilter('minPrice', e.target.value)}
              className="price-input"
              id="filter-min-price"
            />
            <span className="price-separator">—</span>
            <input
              type="number"
              placeholder="Max"
              value={filters.maxPrice || ''}
              onChange={(e) => updateFilter('maxPrice', e.target.value)}
              className="price-input"
              id="filter-max-price"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;

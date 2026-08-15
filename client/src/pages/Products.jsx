import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../features/products/productSlice';
import { fetchCategories } from '../features/categories/categorySlice';
import ProductCard from '../components/ProductCard';
import { ProductSkeleton } from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import useDebounce from '../hooks/useDebounce';
import {
  FiFilter,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiStar,
  FiRefreshCw,
} from 'react-icons/fi';

const pricePresets = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under $50', min: '0', max: '50' },
  { label: '$50 to $150', min: '50', max: '150' },
  { label: '$150 to $300', min: '150', max: '300' },
  { label: '$300 & Above', min: '300', max: '' },
];

const Products = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const { products, meta, isLoading, isError, message } = useSelector(
    (state) => state.products
  );
  const { categories } = useSelector((state) => state.categories);

  // Local filter states
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(searchParams.get('ratings') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [inStock, setInStock] = useState(searchParams.get('inStock') === 'true');
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page'), 10) || 1);

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Synchronize debounced search into URL params
  useEffect(() => {
    const currentUrlSearch = searchParams.get('search') || '';
    if (debouncedSearch !== currentUrlSearch) {
      updateUrlParams({ search: debouncedSearch, page: 1 });
    }
  }, [debouncedSearch]);

  // Synchronize state when URL changes externally
  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setMinRating(searchParams.get('ratings') || '');
    setSort(searchParams.get('sort') || 'newest');
    setInStock(searchParams.get('inStock') === 'true');
    setCurrentPage(parseInt(searchParams.get('page'), 10) || 1);
  }, [searchParams]);

  // Fetch from API whenever URL search params change
  useEffect(() => {
    dispatch(fetchCategories());

    const params = {
      page: searchParams.get('page') || 1,
      limit: 12,
      search: searchParams.get('search') || '',
      category: searchParams.get('category') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      ratings: searchParams.get('ratings') || '',
      sort: searchParams.get('sort') || 'newest',
      inStock: searchParams.get('inStock') || '',
    };

    dispatch(fetchProducts(params));
  }, [dispatch, searchParams]);

  // Update query params in URL
  const updateUrlParams = (changes = {}) => {
    const nextParams = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '' || val === false) {
        nextParams.delete(key);
      } else {
        nextParams.set(key, val.toString());
      }
    });

    setSearchParams(nextParams);
    setIsMobileFilterOpen(false);
  };

  const handleClearAll = () => {
    setSearchInput('');
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setSort('newest');
    setInStock(false);
    setCurrentPage(1);
    setSearchParams(new URLSearchParams());
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > (meta?.pages || 1)) return;
    setCurrentPage(newPage);
    updateUrlParams({ page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeFiltersCount = [
    searchParams.get('search'),
    searchParams.get('category'),
    searchParams.get('minPrice') || searchParams.get('maxPrice'),
    searchParams.get('ratings'),
    searchParams.get('inStock'),
  ].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Header & Live Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
              {selectedCategory
                ? `${selectedCategory} Collection`
                : searchParams.get('search')
                ? `Results for "${searchParams.get('search')}"`
                : 'Explore All Products'}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Showing {products.length} of {meta.total || 0} curated items
            </p>
          </div>

          {/* Search Input on catalog */}
          <div className="w-full md:w-80 relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Live filter products..."
              className="w-full pl-10 pr-9 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 p-1 cursor-pointer"
              >
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Action bar: Mobile toggle, Active filter chips & Sort dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-neutral-800 bg-white border border-neutral-200 rounded-xl shadow-sm"
            >
              <FiFilter className="w-3.5 h-3.5 text-indigo-600" />
              Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
            </button>

            {/* Active filter badges */}
            {selectedCategory && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Category: {selectedCategory}
                <button
                  onClick={() => updateUrlParams({ category: '', page: 1 })}
                  className="hover:text-indigo-900"
                >
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            )}

            {(minPrice || maxPrice) && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Price: ${minPrice || '0'} - ${maxPrice || 'Any'}
                <button
                  onClick={() =>
                    updateUrlParams({ minPrice: '', maxPrice: '', page: 1 })
                  }
                  className="hover:text-indigo-900"
                >
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            )}

            {minRating && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {minRating}★ & Above
                <button
                  onClick={() => updateUrlParams({ ratings: '', page: 1 })}
                  className="hover:text-indigo-900"
                >
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            )}

            {inStock && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                In Stock Only
                <button
                  onClick={() => updateUrlParams({ inStock: '', page: 1 })}
                  className="hover:text-indigo-900"
                >
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            )}

            {activeFiltersCount > 0 && (
              <button
                onClick={handleClearAll}
                className="text-xs font-semibold text-rose-600 hover:text-rose-800 ml-1 cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Sort selection */}
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs font-semibold text-neutral-500 whitespace-nowrap hidden sm:inline">
              Sort by:
            </span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                updateUrlParams({ sort: e.target.value, page: 1 });
              }}
              className="px-3 py-2 bg-white border border-neutral-200 rounded-xl text-xs sm:text-sm font-semibold text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer shadow-sm"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Customer Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. Main Layout: Sidebar Filters + Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block space-y-6">
          <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-900 font-heading">
                Filter Catalog
              </h3>
              {activeFiltersCount > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Department Categories */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 mb-3">
                Categories
              </h4>
              <div className="space-y-1">
                <button
                  onClick={() => updateUrlParams({ category: '', page: 1 })}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    !selectedCategory
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c._id}
                    onClick={() =>
                      updateUrlParams({ category: c.slug || c.name, page: 1 })
                    }
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      selectedCategory === c.slug || selectedCategory === c.name
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Presets & Inputs */}
            <div className="space-y-3 pt-3 border-t border-neutral-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                Price Range
              </h4>
              <div className="space-y-1.5">
                {pricePresets.map((preset, idx) => {
                  const isSelected =
                    minPrice === preset.min && maxPrice === preset.max;
                  return (
                    <button
                      key={idx}
                      onClick={() =>
                        updateUrlParams({
                          minPrice: preset.min,
                          maxPrice: preset.max,
                          page: 1,
                        })
                      }
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50 text-indigo-700 font-bold'
                          : 'text-neutral-600 hover:bg-neutral-50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Custom Min / Max */}
              <div className="pt-2 flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min $"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs focus:bg-white focus:outline-none"
                />
                <span className="text-neutral-400 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max $"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs focus:bg-white focus:outline-none"
                />
              </div>
              <button
                onClick={() => updateUrlParams({ minPrice, maxPrice, page: 1 })}
                className="w-full py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
              >
                Apply Range
              </button>
            </div>

            {/* Customer Rating Filter */}
            <div className="space-y-2 pt-3 border-t border-neutral-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                Minimum Rating
              </h4>
              <div className="space-y-1">
                {[4, 3, 2].map((star) => (
                  <button
                    key={star}
                    onClick={() =>
                      updateUrlParams({
                        ratings: minRating === star.toString() ? '' : star.toString(),
                        page: 1,
                      })
                    }
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      minRating === star.toString()
                        ? 'bg-amber-50 text-amber-900 font-bold'
                        : 'text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex items-center text-amber-500 gap-1">
                      {[...Array(star)].map((_, i) => (
                        <FiStar key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                      <span className="text-neutral-700 ml-1">& Up</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Availability Checkbox */}
            <div className="pt-3 border-t border-neutral-100">
              <label className="flex items-center gap-2.5 text-xs font-semibold text-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => {
                    setInStock(e.target.checked);
                    updateUrlParams({ inStock: e.target.checked ? 'true' : '', page: 1 });
                  }}
                  className="rounded border-neutral-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                />
                In Stock Only
              </label>
            </div>
          </div>
        </aside>

        {/* 3. Product Grid & Pagination Area */}
        <div className="md:col-span-3 space-y-8">
          {isError && (
            <ErrorMessage
              message={message}
              onRetry={() => dispatch(fetchProducts(searchParams))}
            />
          )}

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {[...Array(6)].map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-neutral-200/80 p-8 space-y-3 shadow-sm">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto">
                <FiSearch className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900 font-heading">
                No matching products found
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 max-w-sm mx-auto">
                We couldn't find any products matching your search or active filters.
              </p>
              <div className="pt-2">
                <button
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  <FiRefreshCw className="w-3.5 h-3.5" /> Reset All Filters
                </button>
              </div>
            </div>
          )}

          {/* Pagination */}
          {meta?.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6 border-t border-neutral-200">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="flex items-center gap-1 px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-50 shadow-sm cursor-pointer"
              >
                <FiChevronLeft className="w-4 h-4" /> Prev
              </button>

              <div className="flex items-center gap-1">
                {[...Array(meta.pages)].map((_, i) => {
                  const pageNum = i + 1;
                  const isActive = pageNum === currentPage;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-9 h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= meta.pages}
                className="flex items-center gap-1 px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-50 shadow-sm cursor-pointer"
              >
                Next <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto md:hidden">
          <div
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm"
            onClick={() => setIsMobileFilterOpen(false)}
          />
          <div className="relative min-h-screen flex justify-end">
            <div className="w-full max-w-xs bg-white p-6 space-y-6 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                <h3 className="font-bold text-neutral-900 font-heading">
                  Filter Catalog
                </h3>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {/* Categories */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2">
                  Category
                </h4>
                <div className="space-y-1">
                  <button
                    onClick={() => updateUrlParams({ category: '', page: 1 })}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      !selectedCategory ? 'bg-indigo-50 text-indigo-700' : 'text-neutral-600'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c._id}
                      onClick={() =>
                        updateUrlParams({ category: c.slug || c.name, page: 1 })
                      }
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        selectedCategory === c.slug || selectedCategory === c.name
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-neutral-600'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <div className="pt-3 border-t border-neutral-200">
                <label className="flex items-center gap-2 text-xs font-semibold text-neutral-800">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => {
                      setInStock(e.target.checked);
                      updateUrlParams({ inStock: e.target.checked ? 'true' : '', page: 1 });
                    }}
                    className="rounded text-indigo-600"
                  />
                  In Stock Only
                </label>
              </div>

              <div className="pt-4 flex gap-2">
                <button
                  onClick={handleClearAll}
                  className="flex-1 py-2 text-xs font-semibold text-neutral-600 bg-neutral-100 rounded-xl"
                >
                  Reset
                </button>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="flex-1 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl"
                >
                  Show Results
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;

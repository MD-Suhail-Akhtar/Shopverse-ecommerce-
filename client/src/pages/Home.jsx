import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFeaturedProducts } from '../features/products/productSlice';
import { fetchCategories } from '../features/categories/categorySlice';
import ProductCard from '../components/ProductCard';
import { ProductSkeleton } from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import {
  FiArrowRight,
  FiCheckCircle,
  FiZap,
  FiShoppingBag,
  FiTruck,
  FiShield,
  FiAward,
} from 'react-icons/fi';

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { featuredProducts, isLoading, isError, message } = useSelector(
    (state) => state.products
  );
  const { categories } = useSelector((state) => state.categories);

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-neutral-900 text-white py-16 sm:py-28">
        {/* Subtle geometric pattern background */}
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#818cf8_1px,transparent_1px)] [background-size:20px_20px]" />
        
        {/* Glow accent */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600/30 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
              <FiZap className="text-indigo-400 animate-bounce" />
              Next-Gen Collection 2026
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] font-heading text-white">
              Elevate Your Everyday Essentials.
            </h1>

            <p className="text-base sm:text-lg text-neutral-300 font-normal leading-relaxed max-w-2xl">
              Experience hand-crafted precision in modern electronics, premium ergonomic workspaces, and streetwear basics built to stand the test of time.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-elevated transition-all active:scale-95"
              >
                <FiShoppingBag className="w-4 h-4" /> Explore All Products
              </Link>
              <Link
                to="/products?isFeatured=true"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-800 text-neutral-200 font-semibold text-sm border border-neutral-700 hover:border-neutral-600 transition-all"
              >
                Featured Gear <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Value Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-8 border-t border-neutral-800/80 text-xs text-neutral-400">
              <div className="flex items-center gap-2">
                <FiTruck className="text-indigo-400 shrink-0 w-4 h-4" />
                <span>Free Express Delivery &gt;$100</span>
              </div>
              <div className="flex items-center gap-2">
                <FiShield className="text-indigo-400 shrink-0 w-4 h-4" />
                <span>2-Year Full Coverage</span>
              </div>
              <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                <FiAward className="text-indigo-400 shrink-0 w-4 h-4" />
                <span>100% Genuine Quality</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading tracking-tight">
              Curated Departments
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Browse top equipment categorized for your modern lifestyle.
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 group"
          >
            All Departments{' '}
            <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category) => (
            <Link
              key={category._id}
              to={`/products?category=${encodeURIComponent(category.slug || category.name)}`}
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-neutral-900 shadow-sm hover:shadow-elevated transition-all"
            >
              <img
                src={
                  category.image ||
                  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80'
                }
                alt={category.name}
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 opacity-70 group-hover:opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/30 to-transparent flex flex-col justify-end p-4 sm:p-5">
                <h3 className="text-base sm:text-lg font-bold text-white font-heading">
                  {category.name}
                </h3>
                <p className="text-xs text-neutral-300 mt-0.5 line-clamp-1">
                  {category.description || 'Explore collection'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <div className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md mb-2">
              Top Customer Picks
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading tracking-tight">
              Featured Products
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Top-selling gear backed by verified customer reviews.
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 group"
          >
            Explore Complete Catalog{' '}
            <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isError && <ErrorMessage message={message} />}

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-neutral-200 p-8 space-y-3">
            <FiShoppingBag className="w-8 h-8 text-neutral-400 mx-auto" />
            <p className="text-sm font-semibold text-neutral-700">
              No featured items available right now.
            </p>
            <Link
              to="/products"
              className="inline-block px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
            >
              Browse All Products
            </Link>
          </div>
        )}
      </section>

      {/* 4. PROMOTIONAL CALLOUT BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-neutral-900 text-white overflow-hidden p-8 sm:p-12 border border-indigo-700/50 shadow-elevated">
          <div className="relative z-10 max-w-xl space-y-4">
            <span className="inline-block text-[11px] font-extrabold uppercase tracking-widest text-indigo-300 bg-white/10 px-3 py-1 rounded-full">
              Limited Time Special Offer
            </span>
            <h3 className="text-2xl sm:text-4xl font-black font-heading leading-tight">
              Get Up to 30% Off Selected Sound & Workspace Gear.
            </h3>
            <p className="text-xs sm:text-sm text-indigo-200 leading-relaxed">
              Upgrade your home setup with spatial audio studio headphones and ergonomic seating with express delivery.
            </p>
            <div className="pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-indigo-950 hover:bg-neutral-100 font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-95"
              >
                Shop The Sale <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

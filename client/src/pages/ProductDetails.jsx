import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProductById,
  fetchRelatedProducts,
} from '../features/products/productSlice';
import { addCartItem } from '../features/cart/cartSlice';
import ProductCard from '../components/ProductCard';
import ProductReviewsSection from '../components/ProductReviewsSection';
import { LoadingSpinner } from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import toast from 'react-hot-toast';
import {
  FiShoppingCart,
  FiStar,
  FiTruck,
  FiShield,
  FiArrowLeft,
  FiMinus,
  FiPlus,
  FiCheck,
  FiAlertTriangle,
  FiRefreshCw,
} from 'react-icons/fi';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { product, relatedProducts, isDetailLoading, isError, message } =
    useSelector((state) => state.products);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    dispatch(fetchProductById(id));
    setSelectedImageIndex(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [dispatch, id]);

  // Once product loads, fetch related items
  useEffect(() => {
    if (product?.category?._id || product?.category) {
      const categoryId = product.category._id || product.category;
      dispatch(
        fetchRelatedProducts({ category: categoryId, excludeId: product._id })
      );
    }
  }, [dispatch, product]);

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) return;
    const res = await dispatch(addCartItem({ product, quantity }));
    if (!res.error) {
      toast.success(`${quantity} × ${product.name} added to cart!`);
    } else {
      toast.error(res.payload || 'Failed to add to cart');
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/cart');
  };

  if (isDetailLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-28 flex flex-col items-center justify-center space-y-4">
        <LoadingSpinner size="lg" />
        <p className="text-xs font-semibold text-neutral-400">Loading product details...</p>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
          <FiAlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-neutral-900 font-heading">
          Product Not Found
        </h2>
        <p className="text-xs text-neutral-500">
          {message || 'The product you are looking for does not exist or has been discontinued.'}
        </p>
        <div className="pt-2">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl transition-all"
          >
            <FiArrowLeft className="w-4 h-4" /> Return to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const images =
    product.images?.length > 0
      ? product.images
      : [
          {
            url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
            alt: product.name,
          },
        ];
  const currentImage = images[selectedImageIndex] || images[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 animate-fade-in">
      {/* 1. Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-neutral-500 overflow-hidden">
        <Link to="/" className="hover:text-neutral-900 transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-neutral-900 transition-colors">
          Products
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              to={`/products?category=${encodeURIComponent(
                product.category.slug || product.category.name
              )}`}
              className="hover:text-neutral-900 transition-colors truncate"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-neutral-900 font-semibold truncate max-w-[200px]">
          {product.name}
        </span>
      </nav>

      {/* 2. Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
        {/* Left: Interactive Image Gallery */}
        <div className="space-y-4">
          <div className="relative bg-white rounded-3xl border border-neutral-200 overflow-hidden aspect-square flex items-center justify-center p-6 shadow-sm">
            <img
              src={currentImage.url}
              alt={currentImage.alt || product.name}
              className="w-full h-full object-contain object-center transition-all duration-300"
            />
            {hasDiscount && (
              <span className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded-lg shadow-sm uppercase tracking-wider">
                Save ${(product.price - product.discountPrice).toFixed(2)}
              </span>
            )}
          </div>

          {/* Thumbnails list */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`w-20 h-20 rounded-2xl bg-white border-2 overflow-hidden shrink-0 transition-all cursor-pointer ${
                    selectedImageIndex === idx
                      ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                      : 'border-neutral-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt || `Product preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Purchase Form */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {product.brand && (
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md">
                  {product.brand}
                </span>
              )}
              {product.category?.name && (
                <span className="text-xs font-medium text-neutral-500">
                  {product.category.name}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-neutral-900 font-heading leading-tight">
              {product.name}
            </h1>

            {/* Ratings Summary & Stock Status */}
            <div className="flex items-center gap-4 mt-3 pb-4 border-b border-neutral-200">
              <div className="flex items-center gap-1.5 text-amber-500">
                <FiStar className="w-4 h-4 fill-current" />
                <span className="text-sm font-bold text-neutral-900">
                  {product.ratings > 0 ? product.ratings.toFixed(1) : 'New'}
                </span>
                <span className="text-xs text-neutral-400">
                  ({product.numReviews} ratings)
                </span>
              </div>

              <span className="text-neutral-300">|</span>

              <div>
                {isOutOfStock ? (
                  <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
                    Out of Stock
                  </span>
                ) : isLowStock ? (
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <FiAlertTriangle className="w-3.5 h-3.5" /> Only {product.stock} left in stock
                  </span>
                ) : (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <FiCheck className="w-3.5 h-3.5" /> In Stock ({product.stock} units)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="bg-neutral-100/80 p-5 rounded-2xl flex items-baseline gap-3">
            {hasDiscount ? (
              <>
                <span className="text-3xl sm:text-4xl font-black text-neutral-900 font-heading">
                  ${product.discountPrice.toFixed(2)}
                </span>
                <span className="text-lg text-neutral-400 line-through">
                  ${product.price.toFixed(2)}
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md ml-auto">
                  {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                </span>
              </>
            ) : (
              <span className="text-3xl sm:text-4xl font-black text-neutral-900 font-heading">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>

          {/* Excerpt */}
          <p className="text-sm text-neutral-600 leading-relaxed">
            {product.description}
          </p>

          {/* Purchase Controls */}
          {!isOutOfStock && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                  Select Quantity:
                </span>
                <div className="flex items-center border border-neutral-300 rounded-xl bg-white overflow-hidden shadow-sm">
                  <button
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    disabled={quantity <= 1}
                    className="p-2.5 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30 cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <FiMinus className="w-4 h-4" />
                  </button>
                  <span className="px-5 text-sm font-bold text-neutral-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity((prev) => Math.min(product.stock, prev + 1))
                    }
                    disabled={quantity >= product.stock}
                    className="p-2.5 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30 cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <FiPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm shadow-md active:scale-98 transition-all cursor-pointer"
                >
                  <FiShoppingCart className="w-4 h-4" /> Add to Cart
                </button>

                <button
                  onClick={handleBuyNow}
                  className="flex-1 py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md active:scale-98 transition-all cursor-pointer"
                >
                  Buy Now
                </button>
              </div>
            </div>
          )}

          {/* Guarantees Strip */}
          <div className="p-4 rounded-2xl border border-neutral-200 bg-white space-y-2.5 text-xs text-neutral-600 shadow-sm">
            <div className="flex items-center gap-2.5">
              <FiTruck className="text-indigo-600 w-4 h-4 shrink-0" />
              <span>Complimentary insured shipping on orders over $100</span>
            </div>
            <div className="flex items-center gap-2.5">
              <FiShield className="text-indigo-600 w-4 h-4 shrink-0" />
              <span>Includes 2-Year Official Manufacturer Warranty</span>
            </div>
            <div className="flex items-center gap-2.5">
              <FiRefreshCw className="text-indigo-600 w-4 h-4 shrink-0" />
              <span>30-Day Hassle-Free Returns & Replacements</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Customer Reviews Section */}
      <section className="pt-6 border-t border-neutral-200">
        <ProductReviewsSection
          productId={product._id}
          onReviewAdded={() => dispatch(fetchProductById(id))}
        />
      </section>

      {/* 4. Related Products Recommendations */}
      {relatedProducts.length > 0 && (
        <section className="pt-10 border-t border-neutral-200 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-neutral-900 font-heading">
              You Might Also Like
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Explore similar items in the {product.category?.name || 'same'} collection.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((relProduct) => (
              <ProductCard key={relProduct._id} product={relProduct} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;

import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addCartItem } from '../features/cart/cartSlice';
import toast from 'react-hot-toast';
import { FiShoppingCart, FiStar } from 'react-icons/fi';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();

  if (!product) return null;

  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const isOutOfStock = product.stock <= 0;
  const imageUrl =
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) {
      toast.error('Product is currently out of stock.');
      return;
    }

    const res = await dispatch(addCartItem({ product, quantity: 1 }));
    if (!res.error) {
      toast.success(`${product.name} added to cart!`);
    } else {
      toast.error(res.payload || 'Failed to add item');
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-neutral-200/80 overflow-hidden hover:border-neutral-300 hover:shadow-card transition-all duration-300 flex flex-col justify-between">
      {/* Product Image Container */}
      <Link
        to={`/products/${product.slug || product._id}`}
        className="relative block bg-neutral-100 aspect-square overflow-hidden cursor-pointer"
      >
        <img
          src={imageUrl}
          alt={product.images?.[0]?.alt || product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="bg-rose-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-sm uppercase tracking-wider">
              Sale
            </span>
          )}
          {product.isFeatured && (
            <span className="bg-indigo-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-sm uppercase tracking-wider">
              Featured
            </span>
          )}
        </div>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-white/95 text-neutral-900 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Brand */}
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1.5">
            <span className="font-medium truncate max-w-[60%]">
              {product.category?.name || 'General'}
            </span>
            {product.brand && (
              <span className="text-neutral-400 font-normal truncate max-w-[35%]">
                {product.brand}
              </span>
            )}
          </div>

          {/* Title */}
          <Link
            to={`/products/${product.slug || product._id}`}
            className="block font-semibold text-neutral-900 text-sm hover:text-indigo-600 transition-colors line-clamp-2 leading-snug"
          >
            {product.name}
          </Link>

          {/* Ratings */}
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex items-center text-amber-500">
              <FiStar className="w-3.5 h-3.5 fill-current" />
              <span className="text-xs font-semibold text-neutral-800 ml-1">
                {product.ratings > 0 ? product.ratings.toFixed(1) : 'New'}
              </span>
            </div>
            {product.numReviews > 0 && (
              <span className="text-xs text-neutral-400">
                ({product.numReviews})
              </span>
            )}
          </div>
        </div>

        {/* Pricing & Add to Cart */}
        <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
          <div>
            {hasDiscount ? (
              <div className="flex flex-col">
                <span className="text-base font-bold text-neutral-900">
                  ${product.discountPrice.toFixed(2)}
                </span>
                <span className="text-xs text-neutral-400 line-through">
                  ${product.price.toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="text-base font-bold text-neutral-900">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`p-2.5 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
              isOutOfStock
                ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                : 'bg-neutral-900 text-white hover:bg-indigo-600 shadow-sm active:scale-95'
            }`}
            title={isOutOfStock ? 'Out of stock' : 'Add to cart'}
            aria-label="Add to cart"
          >
            <FiShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

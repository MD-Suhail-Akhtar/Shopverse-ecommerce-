import React from 'react';
import { Link } from 'react-router-dom';
import { FiShield, FiTruck, FiRefreshCw, FiHeadphones } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-neutral-900 text-neutral-300 pt-12 pb-8 border-t border-neutral-800">
      {/* Features Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 border-b border-neutral-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-neutral-800 rounded-xl text-indigo-400">
              <FiTruck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Free Delivery</h4>
              <p className="text-xs text-neutral-400">On all orders over $100</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-neutral-800 rounded-xl text-indigo-400">
              <FiShield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Secure Payments</h4>
              <p className="text-xs text-neutral-400">Protected by Stripe</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-neutral-800 rounded-xl text-indigo-400">
              <FiRefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Easy Returns</h4>
              <p className="text-xs text-neutral-400">30-day hassle-free policy</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-neutral-800 rounded-xl text-indigo-400">
              <FiHeadphones className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">24/7 Support</h4>
              <p className="text-xs text-neutral-400">Dedicated assistance</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm">
              S
            </div>
            <span className="text-lg font-bold text-white tracking-tight font-heading">
              ShopVerse
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Your destination for modern lifestyle essentials, cutting-edge electronics, and elevated fashion. Built with performance and precision.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-100 mb-3 font-heading">
            Quick Links
          </h4>
          <ul className="space-y-2 text-xs text-neutral-400">
            <li>
              <Link to="/products" className="hover:text-white transition-colors">
                All Products
              </Link>
            </li>
            <li>
              <Link to="/products?isFeatured=true" className="hover:text-white transition-colors">
                Featured Gear
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-white transition-colors">
                Shopping Cart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-100 mb-3 font-heading">
            Customer Account
          </h4>
          <ul className="space-y-2 text-xs text-neutral-400">
            <li>
              <Link to="/profile" className="hover:text-white transition-colors">
                Account Settings
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-white transition-colors">
                Track Orders
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white transition-colors">
                Member Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-100 mb-3 font-heading">
            Contact & Support
          </h4>
          <p className="text-xs text-neutral-400 mb-2">
            Have questions or need order help?
          </p>
          <p className="text-xs font-medium text-indigo-400">support@shopverse.dev</p>
          <p className="text-xs text-neutral-500 mt-2">Mon - Fri: 9am - 6pm EST</p>
        </div>
      </div>

      {/* Copyright */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-neutral-800 text-center text-xs text-neutral-500">
        © {new Date().getFullYear()} ShopVerse E-Commerce. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;

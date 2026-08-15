import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4">
      <div className="text-center max-w-md space-y-4">
        <h1 className="text-7xl font-black text-indigo-600 font-heading">404</h1>
        <h2 className="text-2xl font-bold text-neutral-900 font-heading">
          Page Not Found
        </h2>
        <p className="text-sm text-neutral-500">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all"
          >
            <FiArrowLeft className="w-4 h-4" /> Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

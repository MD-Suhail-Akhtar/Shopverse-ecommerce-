import React, { useEffect, useState } from 'react';
import reviewService from '../../services/reviewService';
import StarRating from '../../components/StarRating';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import Button from '../../components/Button';
import toast from 'react-hot-toast';
import {
  FiMessageSquare,
  FiTrash2,
  FiCheckCircle,
  FiAlertTriangle,
  FiChevronLeft,
  FiChevronRight,
  FiExternalLink,
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Delete modal
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadReviews = async () => {
    setIsLoading(true);
    try {
      const res = await reviewService.getAllReviewsAdmin({
        page: currentPage,
        limit: 10,
      });
      setReviews(res.data || []);
      setMeta(res.meta || { page: 1, limit: 10, total: 0, pages: 1 });
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reviews.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [currentPage]);

  const handleDeleteReview = async () => {
    if (!reviewToDelete) return;
    setIsDeleting(true);

    try {
      await reviewService.adminDeleteReview(reviewToDelete._id);
      toast.success('Review removed.');
      setIsDeleteModalOpen(false);
      loadReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete review.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
          Customer Review Moderation
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
          Monitor feedback, ensure authentic verified buyer ratings, and moderate spam.
        </p>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Reviews Table */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : reviews.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50/80 text-neutral-400 font-bold uppercase tracking-wider border-b border-neutral-100">
                <tr>
                  <th className="py-3.5 px-6">Product</th>
                  <th className="py-3.5 px-6">Reviewer</th>
                  <th className="py-3.5 px-6">Rating</th>
                  <th className="py-3.5 px-6">Feedback</th>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {reviews.map((rev) => (
                  <tr key={rev._id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="py-4 px-6 max-w-xs">
                      {rev.product ? (
                        <Link
                          to={`/products/${rev.product.slug || rev.product._id}`}
                          target="_blank"
                          className="font-bold text-neutral-900 hover:text-indigo-600 truncate flex items-center gap-1.5"
                        >
                          <span className="truncate">{rev.product.name}</span>
                          <FiExternalLink className="w-3 h-3 shrink-0 text-neutral-400" />
                        </Link>
                      ) : (
                        <span className="text-neutral-400 italic">Deleted Product</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-bold text-neutral-900">{rev.user?.name || 'Customer'}</p>
                      <p className="text-[11px] text-neutral-400">{rev.user?.email}</p>
                      {rev.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded mt-0.5">
                          <FiCheckCircle className="w-2.5 h-2.5" /> Verified
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <StarRating rating={rev.rating} size="sm" />
                    </td>
                    <td className="py-4 px-6 max-w-md">
                      {rev.title && (
                        <p className="font-bold text-neutral-900 mb-0.5">{rev.title}</p>
                      )}
                      <p className="text-neutral-600 line-clamp-2">{rev.comment}</p>
                    </td>
                    <td className="py-4 px-6 text-neutral-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => {
                          setReviewToDelete(rev);
                          setIsDeleteModalOpen(true);
                        }}
                        className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete Review"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center space-y-2">
            <FiMessageSquare className="w-8 h-8 text-neutral-300 mx-auto" />
            <p className="font-bold text-neutral-900 text-sm">No customer reviews yet</p>
          </div>
        )}

        {/* Pagination Footer */}
        {meta?.pages > 1 && (
          <div className="px-6 py-4 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
            <span>Showing page {meta.page} of {meta.pages}</span>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="p-1.5 rounded-lg border border-neutral-200 disabled:opacity-30 cursor-pointer"
              >
                <FiChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-neutral-900">{currentPage}</span>
              <button
                disabled={currentPage >= meta.pages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="p-1.5 rounded-lg border border-neutral-200 disabled:opacity-30 cursor-pointer"
              >
                <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Review Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Moderate & Delete Review"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 p-3.5 rounded-xl text-rose-900">
            <FiAlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <p>
              Are you sure you want to permanently delete this customer review? The product's average rating and review count will be recalculated automatically.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteModalOpen(false)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteReview}
              isLoading={isDeleting}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
            >
              Delete Review
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminReviews;

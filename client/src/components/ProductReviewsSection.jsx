import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import reviewService from '../services/reviewService';
import StarRating from './StarRating';
import Button from './Button';
import Modal from './Modal';
import { LoadingSpinner } from './LoadingSpinner';
import toast from 'react-hot-toast';
import {
  FiCheckCircle,
  FiTrash2,
  FiEdit,
  FiMessageSquare,
  FiStar,
  FiAlertTriangle,
} from 'react-icons/fi';

const ProductReviewsSection = ({ productId, onReviewAdded = () => {} }) => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [reviews, setReviews] = useState([]);
  const [distribution, setDistribution] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Write / Edit review form state
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit / Delete modal states
  const [editingReview, setEditingReview] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState(null);

  const loadReviews = async () => {
    if (!productId) return;
    try {
      const res = await reviewService.getProductReviews(productId);
      setReviews(res.data?.reviews || []);
      setDistribution(res.data?.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
      setAverageRating(res.data?.averageRating || 0);
      setTotalReviews(res.data?.count || 0);
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [productId]);

  const userExistingReview = reviews.find(
    (r) => r.user?._id === user?._id || r.user === user?._id
  );

  const handleCreateReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to submit a review.');
      return;
    }

    if (!comment.trim()) {
      toast.error('Review comment is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await reviewService.createReview(productId, { rating, title, comment });
      toast.success('Thank you! Your review has been published.');
      setTitle('');
      setComment('');
      setRating(5);
      loadReviews();
      onReviewAdded();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (rev) => {
    setEditingReview(rev);
    setRating(rev.rating);
    setTitle(rev.title || '');
    setComment(rev.comment || '');
    setIsEditModalOpen(true);
  };

  const handleUpdateReview = async (e) => {
    e.preventDefault();
    if (!editingReview) return;

    setIsSubmitting(true);
    try {
      await reviewService.updateReview(editingReview._id, {
        rating,
        title,
        comment,
      });
      toast.success('Review updated successfully.');
      setIsEditModalOpen(false);
      loadReviews();
      onReviewAdded();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!reviewToDelete) return;

    setIsSubmitting(true);
    try {
      await reviewService.deleteReview(reviewToDelete._id);
      toast.success('Review removed.');
      setIsDeleteModalOpen(false);
      loadReviews();
      onReviewAdded();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 flex justify-center">
        <LoadingSpinner size="md" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. Rating Summary Breakdown */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Left: Big Average Star Score */}
          <div className="text-center md:text-left space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400">
              Customer Rating
            </h3>
            <div className="flex items-baseline justify-center md:justify-start gap-2">
              <span className="text-4xl sm:text-5xl font-black text-neutral-900 font-heading">
                {averageRating > 0 ? averageRating.toFixed(1) : '0.0'}
              </span>
              <span className="text-neutral-400 text-sm font-semibold">/ 5.0</span>
            </div>
            <div className="flex justify-center md:justify-start">
              <StarRating rating={averageRating} size="md" />
            </div>
            <p className="text-xs text-neutral-500 font-medium">
              Based on {totalReviews} verified customer reviews
            </p>
          </div>

          {/* Middle: Star Distribution Bars */}
          <div className="md:col-span-2 space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = distribution[star] || 0;
              const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;

              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-bold text-neutral-700 flex items-center gap-1">
                    {star} <FiStar className="w-3 h-3 text-amber-400 fill-amber-400" />
                  </span>
                  <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-neutral-400 font-semibold">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Write Review Form or Existing Review Banner */}
      {!userExistingReview ? (
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 sm:p-8 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-neutral-900 font-heading pb-2 border-b border-neutral-100">
            Write a Customer Review
          </h3>

          {isAuthenticated ? (
            <form onSubmit={handleCreateReview} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                  Overall Rating *
                </label>
                <div className="flex items-center gap-3">
                  <StarRating
                    rating={rating}
                    interactive={true}
                    onChange={(r) => setRating(r)}
                    size="lg"
                  />
                  <span className="font-bold text-neutral-900 text-sm">
                    {rating} of 5 Stars
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
                  Headline / Title (Optional)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Exceptional sound clarity and build quality!"
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
                  Written Feedback *
                </label>
                <textarea
                  rows="3"
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your personal experience with this product..."
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end pt-1">
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  className="py-2.5 px-5 rounded-xl text-xs font-semibold"
                >
                  Submit Review
                </Button>
              </div>
            </form>
          ) : (
            <div className="bg-neutral-50 p-4 rounded-2xl text-center space-y-2">
              <p className="text-xs text-neutral-600">
                You must be signed in to submit a verified product review.
              </p>
              <Link
                to="/login"
                className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
              >
                Sign In to Review
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <FiCheckCircle className="w-5 h-5 text-indigo-600 shrink-0" />
            <span className="font-semibold text-indigo-950">
              You have already reviewed this product.
            </span>
          </div>
          <button
            onClick={() => handleOpenEdit(userExistingReview)}
            className="px-3.5 py-1.5 bg-white border border-indigo-200 text-indigo-700 font-bold rounded-xl hover:bg-indigo-100/50 cursor-pointer transition-colors"
          >
            Edit My Review
          </button>
        </div>
      )}

      {/* 3. Review List */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-neutral-900 font-heading">
          All Reviews ({totalReviews})
        </h3>

        {reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((rev) => {
              const isOwner = user && (rev.user?._id === user._id || rev.user === user._id);

              return (
                <div
                  key={rev._id}
                  className="bg-white rounded-3xl border border-neutral-200/80 p-5 sm:p-6 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-neutral-100 flex items-center justify-center font-bold text-neutral-700 text-xs">
                        {rev.user?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-neutral-900 text-xs">
                            {rev.user?.name || 'Customer'}
                          </p>
                          {rev.isVerifiedPurchase && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.2 rounded-full">
                              <FiCheckCircle className="w-2.5 h-2.5" /> Verified Buyer
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-neutral-400">
                          {new Date(rev.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    {isOwner && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(rev)}
                          className="p-1.5 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg cursor-pointer transition-colors"
                          title="Edit"
                        >
                          <FiEdit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setReviewToDelete(rev);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                          title="Delete"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <StarRating rating={rev.rating} size="sm" />
                    {rev.title && (
                      <span className="font-bold text-neutral-900 text-xs">
                        {rev.title}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-neutral-200/80 p-12 text-center space-y-2">
            <FiMessageSquare className="w-8 h-8 text-neutral-300 mx-auto" />
            <p className="font-bold text-neutral-900 text-sm">No reviews yet</p>
            <p className="text-xs text-neutral-500">
              Be the first to review this product and share your thoughts!
            </p>
          </div>
        )}
      </div>

      {/* Edit Review Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Your Review"
      >
        <form onSubmit={handleUpdateReview} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
              Rating *
            </label>
            <StarRating
              rating={rating}
              interactive={true}
              onChange={(r) => setRating(r)}
              size="lg"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
              Comment *
            </label>
            <textarea
              rows="3"
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditModalOpen(false)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="text-xs font-semibold"
            >
              Update Review
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Review Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Review"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 p-3 rounded-xl text-rose-900">
            <FiAlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <p>
              Are you sure you want to remove this review? This action cannot be undone.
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
              isLoading={isSubmitting}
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

export default ProductReviewsSection;

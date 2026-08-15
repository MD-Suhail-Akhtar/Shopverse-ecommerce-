import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../features/categories/categorySlice';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import Button from '../../components/Button';
import toast from 'react-hot-toast';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiLayers,
  FiAlertTriangle,
} from 'react-icons/fi';

const AdminCategories = () => {
  const dispatch = useDispatch();
  const { categories, isLoading, isError, message } = useSelector(
    (state) => state.categories
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
  });

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '', image: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name || '',
      description: category.description || '',
      image: category.image || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenDelete = (category) => {
    setCategoryToDelete(category);
    setIsDeleteModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Category name is required.');
      return;
    }

    setIsSubmitting(true);

    let res;
    if (editingCategory) {
      res = await dispatch(
        updateCategory({ id: editingCategory._id, categoryData: formData })
      );
    } else {
      res = await dispatch(createCategory(formData));
    }

    setIsSubmitting(false);

    if (!res.error) {
      toast.success(
        editingCategory ? 'Category updated.' : 'New category created.'
      );
      setIsModalOpen(false);
      dispatch(fetchCategories());
    } else {
      toast.error(res.payload || 'Operation failed.');
    }
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;
    setIsSubmitting(true);

    const res = await dispatch(deleteCategory(categoryToDelete._id));
    setIsSubmitting(false);

    if (!res.error) {
      toast.success('Category removed.');
      setIsDeleteModalOpen(false);
      dispatch(fetchCategories());
    } else {
      toast.error(res.payload || 'Failed to delete category.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
            Category Taxonomy
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Organize products into intuitive collections and catalog sections.
          </p>
        </div>

        <Button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
        >
          <FiPlus className="w-4 h-4" /> Add New Category
        </Button>
      </div>

      {isError && <ErrorMessage message={message} />}

      {/* Categories Grid */}
      {isLoading ? (
        <div className="p-16 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : categories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <div
              key={category._id}
              className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="h-36 bg-neutral-100 relative overflow-hidden">
                <img
                  src={
                    category.image ||
                    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80'
                  }
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                  <h3 className="text-lg font-bold text-white font-heading">
                    {category.name}
                  </h3>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-xs text-neutral-500 line-clamp-2">
                  {category.description || 'No description provided.'}
                </p>

                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-neutral-400">
                    /{category.slug || category.name.toLowerCase()}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(category)}
                      className="p-2 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors cursor-pointer"
                      title="Edit Category"
                    >
                      <FiEdit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenDelete(category)}
                      className="p-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      title="Delete Category"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-16 text-center space-y-2 bg-white rounded-3xl border border-neutral-200">
          <FiLayers className="w-8 h-8 text-neutral-300 mx-auto" />
          <p className="font-bold text-neutral-900 text-sm">No categories created yet</p>
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? `Edit: ${editingCategory.name}` : 'Add Category'}
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Smart Wearables"
              className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
              Banner Image URL
            </label>
            <input
              type="url"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="https://images.unsplash.com/photo-..."
              className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
              Description
            </label>
            <textarea
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief summary of items in this category..."
              className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="text-xs font-semibold"
            >
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Category"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 p-3.5 rounded-xl text-rose-900">
            <FiAlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <p>
              Are you sure you want to delete category <strong>"{categoryToDelete?.name}"</strong>? Products in this collection will become uncategorized.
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
              onClick={handleDelete}
              isLoading={isSubmitting}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
            >
              Delete Category
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminCategories;

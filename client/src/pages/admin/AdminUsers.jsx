import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import adminService from '../../services/adminService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import Button from '../../components/Button';
import toast from 'react-hot-toast';
import {
  FiUsers,
  FiShield,
  FiUser,
  FiTrash2,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';

const AdminUsers = () => {
  const { user: loggedInAdmin } = useSelector((state) => state.auth);

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Delete modal
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getAllUsers({ page: currentPage, limit: 10 });
      setUsers(res.data?.users || []);
      setMeta(res.meta || { page: 1, limit: 10, total: 0, pages: 1 });
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users list.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [currentPage]);

  const handleToggleRole = async (targetUser) => {
    if (targetUser._id === loggedInAdmin?._id) {
      toast.error('You cannot alter your own admin role.');
      return;
    }

    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    try {
      await adminService.updateUser(targetUser._id, { role: nextRole });
      toast.success(`${targetUser.name} role changed to ${nextRole}.`);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user role.');
    }
  };

  const handleToggleStatus = async (targetUser) => {
    if (targetUser._id === loggedInAdmin?._id) {
      toast.error('You cannot deactivate your own account.');
      return;
    }

    const nextStatus = !targetUser.isActive;
    try {
      await adminService.updateUser(targetUser._id, { isActive: nextStatus });
      toast.success(`Account ${nextStatus ? 'activated' : 'deactivated'}.`);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      await adminService.deleteUser(userToDelete._id);
      toast.success('User account deleted.');
      setIsDeleteModalOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
          User Directory & Access Control
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
          View registered customer accounts, manage administrator privileges, and moderate access.
        </p>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50/80 text-neutral-400 font-bold uppercase tracking-wider border-b border-neutral-100">
                <tr>
                  <th className="py-3.5 px-6">User</th>
                  <th className="py-3.5 px-6">Role</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6">Joined Date</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.map((u) => {
                  const isSelf = u._id === loggedInAdmin?._id;

                  return (
                    <tr key={u._id} className="hover:bg-neutral-50/60 transition-colors">
                      <td className="py-4 px-6 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-neutral-100 flex items-center justify-center font-bold text-neutral-600 text-xs shrink-0">
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-neutral-900 flex items-center gap-1.5">
                            {u.name} {isSelf && <span className="text-[10px] text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded font-semibold">(You)</span>}
                          </p>
                          <p className="text-neutral-400 text-[11px]">{u.email}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase inline-flex items-center gap-1 ${
                            u.role === 'admin'
                              ? 'bg-purple-50 text-purple-700'
                              : 'bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          {u.role === 'admin' ? <FiShield className="w-3 h-3" /> : <FiUser className="w-3 h-3" />}
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase inline-flex items-center gap-1 ${
                            u.isActive !== false
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.isActive !== false ? <FiCheckCircle className="w-3 h-3" /> : <FiXCircle className="w-3 h-3" />}
                          {u.isActive !== false ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-neutral-500">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        {!isSelf && (
                          <>
                            <button
                              onClick={() => handleToggleRole(u)}
                              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                            >
                              {u.role === 'admin' ? 'Demote' : 'Make Admin'}
                            </button>
                            <span className="text-neutral-300">|</span>
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className={`text-[11px] font-semibold transition-colors cursor-pointer ${
                                u.isActive !== false
                                  ? 'text-amber-600 hover:text-amber-800'
                                  : 'text-emerald-600 hover:text-emerald-800'
                              }`}
                            >
                              {u.isActive !== false ? 'Disable' : 'Enable'}
                            </button>
                            <span className="text-neutral-300">|</span>
                            <button
                              onClick={() => {
                                setUserToDelete(u);
                                setIsDeleteModalOpen(true);
                              }}
                              className="text-neutral-400 hover:text-rose-600 transition-colors cursor-pointer"
                              title="Delete User"
                            >
                              <FiTrash2 className="w-3.5 h-3.5 inline" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center space-y-2">
            <FiUsers className="w-8 h-8 text-neutral-300 mx-auto" />
            <p className="font-bold text-neutral-900 text-sm">No users registered</p>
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

      {/* Delete User Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete User Account"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 p-3.5 rounded-xl text-rose-900">
            <FiAlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <p>
              Are you sure you want to permanently delete account <strong>"{userToDelete?.name}" ({userToDelete?.email})</strong>? This action cannot be undone.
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
              onClick={handleDeleteUser}
              isLoading={isDeleting}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
            >
              Delete User
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminUsers;

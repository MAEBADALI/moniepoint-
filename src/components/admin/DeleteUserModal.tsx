import React, { useState } from 'react';
import { User } from '../../types';
import { ApiService } from '../../services/api';
import { ADMIN_EMAIL } from '../../services/database';
import {
  AlertTriangle,
  Trash2,
  X,
  UserX,
  ShieldAlert,
} from 'lucide-react';

interface DeleteUserModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (deletedUser: User) => void;
}

export const DeleteUserModal: React.FC<DeleteUserModalProps> = ({
  user,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDelete = async () => {
    if (user.role === 'admin' || user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      setError('Cannot delete the designated Admin account.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await ApiService.deleteUser(user.id, ADMIN_EMAIL);
      onSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Failed to delete user.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-red-100 relative">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Warning Icon & Title */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100 shrink-0">
            <Trash2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Delete User Account
            </h2>
            <p className="text-xs text-red-600 font-semibold mt-0.5">
              Permanent and irreversible action
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* User Details to be deleted */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs mb-4">
          <div className="flex justify-between">
            <span className="text-slate-500">Borrower Name:</span>
            <span className="font-bold text-slate-900">{user.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Email Address:</span>
            <span className="font-medium text-slate-800">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Phone Number:</span>
            <span className="font-medium text-slate-800">{user.phone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">User ID:</span>
            <span className="font-mono text-slate-600">{user.id}</span>
          </div>
        </div>

        {/* Warning Callout */}
        <div className="p-3.5 bg-red-50/70 border border-red-200/80 rounded-2xl text-xs text-red-900 space-y-1 mb-6">
          <span className="font-bold flex items-center gap-1.5 text-red-800">
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
            Everything associated with this user will be removed:
          </span>
          <ul className="list-disc pl-5 text-[11px] text-red-700 space-y-0.5 pt-1">
            <li>User profile & login credentials</li>
            <li>All 3 assigned loan slots</li>
            <li>All submitted loan applications & history</li>
            <li>KYC verifications (NIN & BVN)</li>
            <li>Personal notification records</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-lg shadow-red-500/25 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <span>Deleting User...</span>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Delete User</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

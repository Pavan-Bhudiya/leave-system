'use client';

import { User, getUser, getCurrentUser } from '@/lib/auth';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { requestEmailChange, changePassword } from '@/lib/api';

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(getUser());
  const [loading, setLoading] = useState(!user);

  useEffect(() => {
    if (!user) {
      getCurrentUser().then((u) => {
        setUser(u);
        setLoading(false);
      });
    }
  }, [user]);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailReqStatus, setEmailReqStatus] = useState<'idle' | 'pending' | 'approved'>('idle');

  const handleSubmitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');

    if (newPassword !== confirmPassword) {
      setPwdError('Passwords do not match');
      return;
    }

    setPwdLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      alert('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setPwdError('Failed to change password');
    } finally {
      setPwdLoading(false);
    }
  };

  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');

    if (!newEmail) {
      setEmailError('Email is required');
      return;
    }

    setEmailLoading(true);
    try {
      await requestEmailChange(newEmail);
      setEmailReqStatus('pending');
    } catch (error) {
      setEmailError('Failed to request email change');
    } finally {
      setEmailLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
        <p className="text-slate-600 dark:text-slate-300">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
        <p className="text-slate-600 dark:text-slate-300">You are not logged in.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 sm:p-8 dark:from-slate-900 dark:to-slate-800">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">
          Profile Settings
        </h1>

        <div className="rounded-2xl bg-white p-6 shadow dark:bg-slate-800 mb-6">
          <h2 className="text-xl font-semibold mb-4">Change Password</h2>
          <form onSubmit={handleSubmitPassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
                placeholder="Current password"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
                placeholder="New password (min 8 characters)"
                minLength={8}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
                placeholder="Confirm new password"
                minLength={8}
                required
              />
            </div>

            {pwdError && (
              <p className="text-sm text-red-600 dark:text-red-400">{pwdError}</p>
            )}

            <motion.button
              type="submit"
              disabled={pwdLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-blue-700 hover:to-indigo-700 disabled:opacity-70"
            >
              {pwdLoading ? 'Changing Password...' : 'Change Password'}
            </motion.button>
          </form>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow dark:bg-slate-800">
          <h2 className="text-xl font-semibold mb-4">Change Email</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            Email changes require manager approval. Your new email will be:
          </p>
          <form onSubmit={handleSubmitEmail} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                New Email Address
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
                placeholder="new@email.com"
                required
              />
            </div>

            {emailReqStatus === 'pending' && (
              <p className="text-sm text-yellow-600 dark:text-yellow-400">
                Email change request sent - waiting for manager approval
              </p>
            )}

            {emailReqStatus === 'approved' && (
              <p className="text-sm text-green-600 dark:text-green-400">
                Email successfully changed!
              </p>
            )}

            {emailError && (
              <p className="text-sm text-red-600 dark:text-red-400">{emailError}</p>
            )}

            <motion.button
              type="submit"
              disabled={emailLoading || emailReqStatus === 'pending'}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-blue-700 hover:to-indigo-700 disabled:opacity-70"
            >
              {emailLoading ? 'Requesting...' : 'Request Email Change'}
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
}
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { requestInviteRegen } from '@/lib/api';

export default function ExpiredInvitePage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await requestInviteRegen(email, message);
      setSent(true);
    } catch (error) {
      alert('Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 px-4 py-12 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Request sent to admin. You'll receive a new invitation soon.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 px-4 py-12 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="rounded-3xl bg-white/80 p-8 shadow-2xl backdrop-blur-lg dark:bg-slate-800/80 sm:p-10">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white">
              Invitation Expired
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Your invitation has expired. Request a new one below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Your Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50"
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Message to Admin
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50"
                placeholder="Explain why you need access..."
                rows={3}
                required
              />
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:from-blue-700 hover:to-indigo-700 disabled:opacity-70"
            >
              Request New Invitation
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
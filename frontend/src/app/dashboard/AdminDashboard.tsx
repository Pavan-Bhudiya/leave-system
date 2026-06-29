'use client';

import { User, getUser, getCurrentUser } from '@/lib/auth';
import { inviteUser, getAllInvites } from '@/lib/api';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

type Invitation = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  invitationToken: string | null;
  invitationExpires: string | null;
  inviteRequestMessage: string | null;
};

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(getUser());
  const [loading, setLoading] = useState(!user);
  const [invites, setInvites] = useState<Invitation[]>([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('MANAGER');
  const [inviting, setInviting] = useState(false);

  const fetchInvites = async () => {
    const data = await getAllInvites();
    setInvites(data);
  };

  useEffect(() => {
    if (user) {
      fetchInvites();
    } else {
      getCurrentUser().then((u) => {
        setUser(u);
        setLoading(false);
      });
    }
  }, [user]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    try {
      await inviteUser(email, role);
      setEmail('');
      fetchInvites();
    } catch (error) {
      alert('Failed to send invitation');
    } finally {
      setInviting(false);
    }
  };

  if (loading && !user) {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8 dark:from-slate-900 dark:to-slate-800">
      <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
        Admin Dashboard
      </h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Invite managers and HR to the system
      </p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow dark:bg-slate-800">
          <h2 className="text-xl font-semibold mb-4">Invite User</h2>
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
              >
                <option value="MANAGER">Manager</option>
                <option value="HR">HR</option>
              </select>
            </div>

<motion.button
               type="submit"
               disabled={inviting}
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:from-blue-700 hover:to-indigo-700 disabled:opacity-70"
             >
               {inviting ? 'Sending...' : 'Send Invitation'}
             </motion.button>
          </form>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow dark:bg-slate-800">
          <h2 className="text-xl font-semibold mb-4">Pending Invitations</h2>
          <InvitationsList invites={invites} />
        </div>
      </div>
    </div>
  );
}

function InvitationsList({ invites }: { invites: Invitation[] }) {
  if (invites.length === 0) {
    return <p className="text-slate-500 dark:text-slate-400">No pending invitations.</p>;
  }

  return (
    <div className="space-y-3">
      {invites.map((invite) => (
        <div key={invite.id} className="border-b border-slate-200 pb-3 dark:border-slate-700">
          <p className="font-medium">{invite.email}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Role: {invite.role}
          </p>
          {invite.inviteRequestMessage && (
            <p className="text-xs text-purple-600 mt-1">
              Request: {invite.inviteRequestMessage}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
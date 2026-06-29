'use client';

import { User, getUser, getCurrentUser } from '@/lib/auth';
import { createLeave, getMyLeaves } from '@/lib/api';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

type LeaveType = 'VACATION' | 'SICK' | 'PERSONAL' | 'UNPAID';

type LeaveRequest = {
  id: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  createdAt: string;
};

export default function EmployeeDashboard() {
  const [user, setUser] = useState<User | null>(getUser());
  const [loading, setLoading] = useState(!user);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const fetchLeaves = async () => {
    const data = await getMyLeaves();
    setLeaves(data);
  };

  const filteredLeaves = leaves.filter(leave => {
    if (activeTab === 'all') return true;
    return leave.status.toLowerCase() === activeTab;
  });

  useEffect(() => {
    if (user) {
      fetchLeaves();
    } else {
      getCurrentUser().then((u) => {
        setUser(u);
        setLoading(false);
      });
    }
  }, [user]);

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 sm:p-8 dark:from-slate-900 dark:to-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white">
          Welcome, {user.name} 👋
        </h1>
        <Link href="/dashboard/profile" className="mt-2 sm:mt-0 text-sm text-blue-600 hover:text-blue-700">
          Profile Settings
        </Link>
      </div>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Your leave balance: <strong>18 days</strong> remaining
      </p>
      
      <div className="mt-6 sm:mt-8 grid gap-4 sm:gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 sm:p-6 shadow dark:bg-slate-800">
          <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Request Leave</h2>
          <LeaveForm onSuccess={fetchLeaves} />
        </div>
        
        <div className="rounded-2xl bg-white p-4 sm:p-6 shadow dark:bg-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 sm:mb-4">
            <h2 className="text-lg sm:text-xl font-semibold">My Requests</h2>
          </div>
          
          <div className="flex flex-wrap gap-1 mb-3">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 text-xs sm:text-sm rounded-lg ${
                  activeTab === tab 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          
          <LeaveList leaves={filteredLeaves} activeTab={activeTab} />
        </div>
      </div>
    </div>
  );
}

function LeaveForm({ onSuccess }: { 
  onSuccess: () => void; 
}) {
  const [type, setType] = useState<LeaveType>('VACATION');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createLeave({ startDate, endDate, reason, type });
      onSuccess();
      setStartDate('');
      setEndDate('');
      setReason('');
    } catch (error) {
      alert('Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Leave Type
        </label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as LeaveType)}
          className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
        >
          <option value="VACATION">Vacation</option>
          <option value="SICK">Sick Leave</option>
          <option value="PERSONAL">Personal</option>
          <option value="UNPAID">Unpaid Leave</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Start Date
        </label>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          End Date
        </label>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Reason
        </label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50 dark:text-white"
          rows={3}
          required
        />
      </div>

<motion.button
         type="submit"
         disabled={submitting}
         whileHover={{ scale: 1.02 }}
         whileTap={{ scale: 0.98 }}
         className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-blue-700 hover:to-indigo-700 disabled:opacity-70"
       >
         {submitting ? 'Submitting...' : 'Submit Request'}
       </motion.button>
    </form>
  );
}

function LeaveList({ leaves, activeTab }: { leaves: LeaveRequest[]; activeTab: string }) {
  if (leaves.length === 0) {
    return <p className="text-slate-500 dark:text-slate-400">No leave requests yet.</p>;
  }

  return (
    <div className="space-y-3">
      {leaves.map((leave) => (
        <div key={leave.id} className="border-b border-slate-200 pb-3 dark:border-slate-700">
          <div className="flex justify-between">
            <span className="font-medium capitalize">{leave.type.toLowerCase().replace('_', ' ')}</span>
            <span className={`text-xs px-2 py-1 rounded ${
              leave.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
              leave.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
              'bg-red-100 text-red-800'
            }`}>
              {leave.status}
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {leave.startDate} - {leave.endDate}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">{leave.reason}</p>
        </div>
      ))}
    </div>
  );
}
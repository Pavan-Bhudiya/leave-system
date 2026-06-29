'use client';

import { User, getUser, getCurrentUser } from '@/lib/auth';
import { getPendingApprovals, approveLeave, rejectLeave, getEmailChangeRequests, approveEmailChange } from '@/lib/api';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

type WorkflowInstance = {
  id: string;
  currentStep: number;
  status: string;
  leaveRequest: {
    id: string;
    type: string;
    startDate: string;
    endDate: string;
    reason: string;
    user: {
      name: string;
      email: string;
    };
  };
  workflow: {
    steps: { order: number; role: string }[];
  };
};

export default function ManagerDashboard() {
  const [user, setUser] = useState<User | null>(getUser());
  const [loading, setLoading] = useState(!user);
  const [pending, setPending] = useState<WorkflowInstance[]>([]);
  const [emailRequests, setEmailRequests] = useState<any[]>([]);

  const fetchPending = async () => {
    const data = await getPendingApprovals();
    setPending(data);
  };

  const fetchEmailRequests = async () => {
    const data = await getEmailChangeRequests();
    setEmailRequests(data);
  };

  useEffect(() => {
    if (user) {
      fetchPending();
      fetchEmailRequests();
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

  const handleApprove = async (instanceId: string) => {
    setLoading(true);
    try {
      await approveLeave(instanceId);
      fetchPending();
    } catch (error) {
      alert('Failed to approve');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (instanceId: string) => {
    const comment = prompt('Optional rejection comment:');
    setLoading(true);
    try {
      await rejectLeave(instanceId, comment || undefined);
      fetchPending();
    } catch (error) {
      alert('Failed to reject');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveEmail = async (userId: string) => {
    setLoading(true);
    try {
      await approveEmailChange(userId);
      fetchEmailRequests();
    } catch (error) {
      alert('Failed to approve email change');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 sm:p-8 dark:from-slate-900 dark:to-slate-800">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white">
        Manager Dashboard
      </h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Team pending approvals: <strong>{pending.length}</strong>
      </p>
      <div className="mt-6 sm:mt-8 grid gap-4 sm:gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 sm:p-6 shadow dark:bg-slate-800">
          <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Pending Requests</h2>
          <PendingRequests 
            pending={pending} 
            onApprove={handleApprove} 
            onReject={handleReject}
            loading={loading}
          />
        </div>

        <div className="rounded-2xl bg-white p-4 sm:p-6 shadow dark:bg-slate-800">
          <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Email Change Requests</h2>
          <EmailChangeRequests 
            requests={emailRequests}
            onApprove={handleApproveEmail}
            loading={loading}
          />
        </div>

        <div className="rounded-2xl bg-white p-4 sm:p-6 shadow dark:bg-slate-800 md:col-span-2">
          <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Team Calendar</h2>
          <p className="text-slate-500 dark:text-slate-400">Calendar view coming soon...</p>
        </div>
      </div>
    </div>
  );
}

function PendingRequests({ 
  pending, 
  onApprove, 
  onReject, 
  loading 
}: { 
  pending: WorkflowInstance[]; 
  onApprove: (id: string) => void; 
  onReject: (id: string) => void; 
  loading: boolean;
}) {
  if (pending.length === 0) {
    return <p className="text-slate-500 dark:text-slate-400">No pending approvals.</p>;
  }

  return (
    <div className="space-y-3">
      {pending.map((instance) => (
        <div key={instance.id} className="border-b border-slate-200 pb-4 dark:border-slate-700">
          <div className="flex justify-between items-start mb-2">
            <span className="font-medium capitalize">{instance.leaveRequest.type.toLowerCase()}</span>
            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
              Step {instance.currentStep}
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {instance.leaveRequest.user.name} • {instance.leaveRequest.startDate} - {instance.leaveRequest.endDate}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">{instance.leaveRequest.reason}</p>
          <div className="flex gap-2 mt-3">
            <motion.button
              onClick={() => onApprove(instance.id)}
              disabled={loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-70"
            >
              Approve
            </motion.button>
            <motion.button
              onClick={() => onReject(instance.id)}
              disabled={loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-70"
            >
              Reject
            </motion.button>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmailChangeRequests({ 
  requests, 
  onApprove, 
  loading 
}: { 
  requests: any[]; 
  onApprove: (id: string) => void; 
  loading: boolean;
}) {
  if (requests.length === 0) {
    return <p className="text-slate-500 dark:text-slate-400">No email change requests.</p>;
  }

  return (
    <div className="space-y-3">
      {requests.map((req) => (
        <div key={req.id} className="border-b border-slate-200 pb-3 dark:border-slate-700">
          <p className="font-medium">{req.email}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Wants to change to: {req.requestedEmail}
          </p>
          <motion.button
            onClick={() => onApprove(req.id)}
            disabled={loading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-70"
          >
            Approve Email Change
          </motion.button>
        </div>
      ))}
    </div>
  );
}
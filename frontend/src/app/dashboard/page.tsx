'use client';

import { useEffect, useState } from 'react';
import { getCurrentUser, getUser } from '@/lib/auth';
import EmployeeDashboard from './EmployeeDashboard';
import ManagerDashboard from './ManagerDashboard';
import AdminDashboard from './AdminDashboard';

export default function DashboardPage() {
  const [user, setUser] = useState(getUser());
  const [loading, setLoading] = useState(!user);

  useEffect(() => {
    if (!user) {
      getCurrentUser().then((u) => {
        setUser(u);
        setLoading(false);
      });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-slate-900">
        <div className="text-center">
          <p className="text-lg text-slate-600 dark:text-slate-300">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-slate-900">
        <div className="text-center">
          <p className="text-lg text-slate-600 dark:text-slate-300">You are not logged in.</p>
          <a
            href="/auth/login"
            className="mt-4 inline-block text-blue-600 underline dark:text-blue-400"
          >
            Go to login
          </a>
        </div>
      </div>
    );
  }

  switch (user.role) {
    case 'EMPLOYEE':
      return <EmployeeDashboard />;
    case 'MANAGER':
      return <ManagerDashboard />;
    case 'HR':
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8 dark:from-slate-900 dark:to-slate-800">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
            HR Dashboard
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            HR oversight for all leave requests
          </p>
        </div>
      );
    case 'ADMIN':
      return <AdminDashboard />;
    default:
      return <div>Unknown role</div>;
  }
}
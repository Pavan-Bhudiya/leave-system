'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getUser, getCurrentUser, User } from '@/lib/auth';
import { logout } from '@/lib/api';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const cached = getUser();
    if (cached) {
      setUser(cached);
    } else {
      getCurrentUser().then(setUser);
    }
    setInitialized(true);
  }, []);

  if (!initialized) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    setUser(null);
    window.location.href = '/auth/login';
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link href="/" className="text-xl font-bold text-blue-600 dark:text-blue-400">
          LeaveFlow
        </Link>

        <div className="hidden md:flex gap-4 text-sm font-medium">
          {user ? (
            <>
              <Link href="/dashboard" className="hover:text-blue-600">Dashboard</Link>
              <button onClick={handleLogout} className="hover:text-blue-600">Logout</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="hover:text-blue-600">Login</Link>
              <Link href="/auth/register" className="hover:text-blue-600">Register</Link>
            </>
          )}
        </div>

        <div className="md:hidden">
          <button
            onClick={() => setOpen(!open)}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {open && (
            <div className="absolute top-full right-4 mt-2 w-48 rounded-lg bg-white dark:bg-slate-800 shadow-lg border border-slate-200 dark:border-slate-700 p-4 space-y-2">
              {user ? (
                <>
                  <Link href="/dashboard" className="block text-sm hover:text-blue-600" onClick={() => setOpen(false)}>Dashboard</Link>
                  <button onClick={handleLogout} className="block text-sm w-full text-left hover:text-blue-600">Logout</button>
                </>
              ) : (
                <>
                  <Link href="/auth/login" className="block text-sm hover:text-blue-600" onClick={() => setOpen(false)}>Login</Link>
                  <Link href="/auth/register" className="block text-sm hover:text-blue-600" onClick={() => setOpen(false)}>Register</Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
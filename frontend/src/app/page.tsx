'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950">
      {/* Decorative blobs */}
      <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-600/20" />
      <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-purple-200/40 blur-3xl dark:bg-purple-600/20" />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl text-center">
          {/* Animated logo */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-white/80 p-5 shadow-2xl backdrop-blur-lg dark:bg-slate-800/80"
          >
            <svg
              className="h-14 w-14 text-blue-600 dark:text-blue-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12h6m-3-3v6m-6 4h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </motion.div>

          {/* Title & description */}
          <motion.h1
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="text-4xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-5xl md:text-6xl"
          >
            LeaveFlow
          </motion.h1>

          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.7 }}
            className="mt-4 text-lg text-slate-600 dark:text-slate-300 md:text-xl"
          >
            Streamline your team’s time off. Request, approve, and track leave
            with effortless clarity. Fast, secure, and fully transparent.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.7 }}
            className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center"
          >
<Link
              href="/auth/register"
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              Get started — it's free
            </Link>

            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white/80 px-8 py-3.5 text-base font-semibold text-slate-800 backdrop-blur-sm transition-all hover:bg-white hover:shadow-lg dark:border-slate-600 dark:bg-slate-800/80 dark:text-white dark:hover:bg-slate-700/80"
            >
              I already have an account
            </Link>
          </motion.div>

          {/* Subtle footer note */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            className="mt-12 text-sm text-slate-400 dark:text-slate-600"
          >
            Secure · Team‑ready · Instant setup
          </motion.p>
        </div>
      </div>
    </main>
  );
}
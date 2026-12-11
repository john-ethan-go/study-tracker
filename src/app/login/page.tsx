'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth, TEST_STUDENTS } from '../authentication/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, signup } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.includes('@')) {
      setError('Please enter a valid student email address.');
      return;
    }

    if (isSignUp && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const result = isSignUp
      ? signup(name, email, password)
      : login(email, password);

    if (!result.success) {
      setError(result.error || 'Authentication failed.');
      return;
    }

    router.push('/');
  };

  const fillDemoAccount = (demoEmail: string, demoPassword: string) => {
    setIsSignUp(false);
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F8F6] px-4 py-8">
      <div className="w-full max-w-md mb-4">
        <Link
          href="/"
          className="text-xs font-medium text-stone-500 hover:text-emerald-700 transition"
        >
          ← Back to Study Spots
        </Link>
      </div>

      <div className="w-full max-w-md bg-white/85 backdrop-blur-md border border-stone-200/80 rounded-2xl shadow-sm p-8">
        <div className="text-center mb-7">
          <h1 className="text-2xl font-semibold text-stone-800 tracking-tight">
            {isSignUp ? 'Create an account' : 'Welcome back'}
          </h1>
          <p className="text-sm text-stone-500 mt-1.5">
            {isSignUp
              ? 'Sign up to save favorite study spots and check in'
              : 'Sign in to find available study seats on campus'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sehaj Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5">
              Student Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@edu.sait.ca"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition cursor-pointer mt-2"
          >
            {isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            className="text-xs text-stone-500 hover:text-emerald-700 transition cursor-pointer"
          >
            {isSignUp
              ? 'Already have an account? Sign in'
              : "Don't have an account? Sign up"}
          </button>
        </div>

        {/* Demo Accounts Quick-Fill Box */}
        <div className="mt-7 pt-5 border-t border-stone-200/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400 mb-2.5 text-center">
            Demo Student Logins (Click to Auto-Fill)
          </p>
          <div className="space-y-1.5">
            {TEST_STUDENTS.map((student) => (
              <button
                key={student.email}
                type="button"
                onClick={() => fillDemoAccount(student.email, student.password)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-stone-50 hover:bg-emerald-50/70 border border-stone-200/70 text-left transition cursor-pointer"
              >
                <div>
                  <p className="text-xs font-medium text-stone-700">{student.name}</p>
                  <p className="text-[11px] text-stone-500">{student.email}</p>
                </div>
                <span className="text-[11px] font-mono text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                  {student.password}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
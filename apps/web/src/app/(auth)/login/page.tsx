'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.auth.login({ email, password });
      router.push('/');
    } catch (err: any) {
      setError(err?.message || 'Verification failed. Invalid operational coordinates.');
      setLoading(false);
    }
  };

  const handleDemoAccess = () => {
    setEmail('demo@iades.edu');
    setPassword('demo123');
    setLoading(true);
    setError('');

    api.auth.login({ email: 'demo@iades.edu', password: 'demo123' })
      .then(() => {
        router.push('/');
      })
      .catch((err: any) => {
        setError(err?.message || 'Failed to authenticate guest pass.');
        setLoading(false);
      });
  };

  return (
    <div className="card p-7 border-white/[0.1] bg-[#121417]/90 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.08)] rounded-3xl">
      <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-widest text-center mb-6 font-sans">
        Personnel Sign In
      </h2>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] text-slate-400 uppercase tracking-wider font-semibold mb-1.5">
            Operational Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@domain.edu.in"
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-[11px] text-slate-400 uppercase tracking-wider font-semibold mb-1.5">
            HQ Keyphrase (Password)
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="input-field"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-2.5 rounded-xl text-xs tracking-wider uppercase font-bold mt-2 shadow-[0_4px_16px_rgba(200,169,106,0.25)]"
        >
          {loading ? (
            <span className="w-4 h-4 rounded-full border-2 border-slate-900 border-t-transparent animate-spin" />
          ) : (
            'AUTHENTICATE'
          )}
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between text-xs text-zinc-400">
        <button
          type="button"
          onClick={handleDemoAccess}
          className="hover:text-[#d4bc89] transition-colors underline"
        >
          Request Guest Pass
        </button>
        <Link href="/register" className="text-[#c8a96a] hover:text-[#d4bc89] font-medium hover:underline">
          Register Cadet
        </Link>
      </div>
    </div>
  );
}

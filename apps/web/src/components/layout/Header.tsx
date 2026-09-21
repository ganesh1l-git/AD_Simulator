'use client';

import { useState, useEffect } from 'react';

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      setUptime(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatUptime = (s: number) => {
    const h = Math.floor(s / 3600).toString().padStart(2, '0');
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${h}:${m}:${sec}`;
  };

  return (
    <header className="h-14 sticky top-0 z-30 flex items-center justify-between px-6
      bg-[#090b10]/70 backdrop-blur-2xl -webkit-backdrop-blur-2xl
      border-b border-white/[0.08]
      shadow-[0_4px_24px_-4px_rgba(0,0,0,0.4),inset_0_-1px_0_0_rgba(255,255,255,0.02)]">
      
      {/* Left: Breadcrumb / System Breadcrumb */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-medium tracking-tight">
          <span className="text-neutral-400 font-semibold tracking-wide">IADES</span>
          <span className="text-neutral-600">/</span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-neutral-200 text-[11px] font-medium tracking-tight">
            C2 Ops Center
          </span>
        </div>
      </div>

      {/* Center: Apple Spotlight Search */}
      <div className="flex-1 max-w-md mx-6">
        <div className="relative group">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-sky-400 transition-colors pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Spotlight Search systems, threats, scenarios..."
            className="w-full bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.14]
              focus:border-sky-500/50 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-sky-500/20
              pl-10 pr-12 py-1.5 rounded-full text-xs text-neutral-100 placeholder-neutral-500
              transition-all duration-200"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/[0.08] border border-white/[0.1] text-[9px] font-mono text-neutral-400 pointer-events-none">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right: Status & User */}
      <div className="flex items-center gap-3">
        {/* Apple Pill Status Badge */}
        <div className="hidden lg:flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08]">
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse" />
            <span className="font-semibold text-emerald-400 tracking-wide text-[10px]">ACTIVE SIM</span>
          </div>
          <div className="w-px h-3 bg-white/10" />
          <div className="flex items-center gap-1 text-[11px] text-neutral-400 font-sans">
            <span className="text-[10px] text-neutral-500 font-mono">UP</span>
            <span className="text-neutral-300 font-medium tabular-nums font-mono">{formatUptime(uptime)}</span>
          </div>
        </div>

        <div className="w-px h-4 bg-white/[0.08] hidden sm:block" />

        {/* Notifications Button */}
        <button
          className="relative p-2 rounded-full text-neutral-400 hover:text-neutral-100 hover:bg-white/[0.06] active:scale-95 transition-all duration-150 cursor-pointer"
          aria-label="View notifications"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full shadow-[0_0_6px_rgba(244,63,94,0.8)]" />
        </button>

        {/* User Profile Capsule */}
        <button className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full hover:bg-white/[0.06] active:scale-97 border border-transparent hover:border-white/[0.08] transition-all duration-150 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-sky-600 to-indigo-500 border border-white/20 flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
            OP
          </div>
          <div className="hidden md:block text-left">
            <div className="text-[11px] font-semibold text-neutral-200 tracking-tight leading-tight">Operator</div>
            <div className="text-[9.5px] text-neutral-400 font-sans tracking-tight leading-tight">Defense C2</div>
          </div>
        </button>
      </div>
    </header>
  );
}

export default function DashboardLoading() {
  return (
    <div className="w-full min-h-[70vh] flex flex-col items-center justify-center animate-in fade-in duration-200">
      {/* Apple-style glowing radar pulse spinner */}
      <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-sky-500/20 animate-ping opacity-30" />
        <div className="absolute inset-2 rounded-full border border-sky-400/30 animate-pulse" />
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-sky-500/20 via-sky-400/10 to-indigo-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400 font-bold text-xs shadow-[0_0_20px_rgba(56,189,248,0.25)]">
          AD
        </div>
      </div>

      {/* Loading title & indicator */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-400 tracking-tight">
        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
        Loading module...
      </div>
    </div>
  );
}

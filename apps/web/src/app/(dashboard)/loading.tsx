export default function DashboardLoading() {
  return (
    <div className="w-full min-h-[70vh] flex flex-col items-center justify-center animate-in fade-in duration-200">
      {/* Apple-style glowing radar pulse spinner */}
      <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-[#c8a96a]/20 animate-ping opacity-30" />
        <div className="absolute inset-2 rounded-full border border-[#c8a96a]/30 animate-pulse" />
        <div className="w-9 h-9 rounded-2xl bg-[#181a1f] border border-[#c8a96a]/45 flex items-center justify-center text-[#d4bc89] font-bold text-xs shadow-[0_0_20px_rgba(200,169,106,0.2)]">
          AD
        </div>
      </div>

      {/* Loading title & indicator */}
      <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 tracking-tight">
        <span className="w-1.5 h-1.5 rounded-full bg-[#c8a96a] animate-pulse" />
        Loading module...
      </div>
    </div>
  );
}

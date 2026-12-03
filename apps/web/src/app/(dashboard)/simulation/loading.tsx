export default function SimulationLoading() {
  return (
    <div className="w-full space-y-4 animate-in fade-in duration-150">
      {/* Simulation Header Skeleton */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#121417]/80 border border-white/[0.07] backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] animate-pulse" />
          <div className="space-y-1.5">
            <div className="h-4 w-44 rounded-lg bg-white/[0.08] animate-pulse" />
            <div className="h-3 w-64 rounded-md bg-white/[0.04] animate-pulse" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-24 rounded-xl bg-white/[0.04] animate-pulse" />
          <div className="h-8 w-28 rounded-xl bg-[#c8a96a]/20 animate-pulse" />
        </div>
      </div>

      {/* Main Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Config Column */}
        <div className="lg:col-span-4 space-y-4">
          <div className="h-64 rounded-2xl bg-[#121417]/60 border border-white/[0.06] p-4 space-y-3">
            <div className="h-3.5 w-32 rounded bg-white/[0.08] animate-pulse" />
            <div className="h-10 rounded-xl bg-white/[0.04] animate-pulse" />
            <div className="h-10 rounded-xl bg-white/[0.04] animate-pulse" />
            <div className="h-10 rounded-xl bg-white/[0.04] animate-pulse" />
          </div>
          <div className="h-56 rounded-2xl bg-[#121417]/60 border border-white/[0.06] p-4 space-y-3">
            <div className="h-3.5 w-28 rounded bg-white/[0.08] animate-pulse" />
            <div className="h-24 rounded-xl bg-white/[0.04] animate-pulse" />
          </div>
        </div>

        {/* Right Radar / Sandbox Canvas Skeleton */}
        <div className="lg:col-span-8">
          <div className="h-[520px] rounded-2xl bg-[#121417]/60 border border-white/[0.06] flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-radial from-[#c8a96a]/5 via-transparent to-transparent pointer-events-none" />
            <div className="relative w-24 h-24 flex items-center justify-center mb-4">
              <div className="absolute inset-0 rounded-full border border-[#c8a96a]/20 animate-ping opacity-25" />
              <div className="absolute inset-3 rounded-full border border-[#c8a96a]/30 animate-pulse" />
              <div className="w-10 h-10 rounded-2xl bg-[#c8a96a]/10 border border-[#c8a96a]/35 flex items-center justify-center text-[#d4bc89] font-bold text-xs">
                RADAR
              </div>
            </div>
            <div className="text-xs text-zinc-400 font-medium tracking-tight flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c8a96a] animate-pulse" />
              Initializing Tactical Sandbox &amp; Weapon Catalogs...
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

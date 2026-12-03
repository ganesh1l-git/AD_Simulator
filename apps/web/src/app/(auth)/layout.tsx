'use client';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0b0c0e] text-zinc-100 flex flex-col">
      {/* Classification Banner */}
      <div className="classification-banner">
        UNCLASSIFIED // FOR OFFICIAL USE ONLY — EDUCATIONAL SIMULATOR
      </div>
      
      <div className="flex-1 flex items-center justify-center px-4 relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#c8a96a]/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Login Container */}
        <div className="w-full max-w-[400px] relative z-10 py-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#181a1f] border border-[#c8a96a]/40 text-[#d4bc89] font-bold text-sm mb-3 shadow-[0_0_20px_rgba(200,169,106,0.18),inset_0_1px_0_0_rgba(255,255,255,0.15)]">
              AD
            </div>
            <h1 className="text-xl font-bold text-zinc-100 tracking-tight">IADES Gateway</h1>
            <p className="text-xs text-zinc-400 mt-1">Air Defence Simulator • Secure Command Access</p>
          </div>
          
          {children}
          
          <div className="text-center mt-6 text-[10px] text-slate-400 font-mono tracking-wider uppercase">
            SECURE PROTOCOL — EDUCATIONAL ACCESS ONLY
          </div>
        </div>
      </div>
    </div>
  );
}

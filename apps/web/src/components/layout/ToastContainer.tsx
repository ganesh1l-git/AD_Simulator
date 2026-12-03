'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useUIStore } from '@/stores/uiStore';

export default function ToastContainer() {
  const { toasts, removeToast } = useUIStore();

  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS':
        return (
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 border border-emerald-500/30">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        );
      case 'WARNING':
        return (
          <div className="w-5 h-5 rounded-full bg-[#c8a96a]/20 text-[#d4bc89] flex items-center justify-center flex-shrink-0 border border-[#c8a96a]/35">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        );
      case 'ERROR':
        return (
          <div className="w-5 h-5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center flex-shrink-0 border border-red-500/30">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-5 h-5 rounded-full bg-[#c8a96a]/20 text-[#d4bc89] flex items-center justify-center flex-shrink-0 border border-[#c8a96a]/35">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
    }
  };

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none w-full max-w-md px-4">
      <AnimatePresence mode="sync">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -24, scale: 0.92, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -16, scale: 0.94, filter: 'blur(6px)' }}
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 30,
              mass: 0.8,
            }}
            onClick={() => removeToast(toast.id)}
            className="pointer-events-auto cursor-pointer group flex items-center gap-3 px-4 py-2.5 rounded-full 
              bg-[#0e1013]/95 backdrop-blur-2xl border border-[#c8a96a]/25 
              shadow-[0_12px_32px_-4px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.12)]
              hover:border-white/25 active:scale-[0.98] transition-transform"
          >
            {getStatusIcon(toast.type)}
            <span className="text-xs font-medium text-slate-100 tracking-tight select-none">
              {toast.message}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeToast(toast.id);
              }}
              className="ml-1 text-slate-400 hover:text-white p-0.5 rounded-full transition-colors opacity-60 group-hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

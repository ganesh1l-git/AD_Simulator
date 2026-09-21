'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import ToastContainer from '@/components/layout/ToastContainer';
import TopProgressBar from '@/components/layout/TopProgressBar';
import { useUIStore } from '@/stores/uiStore';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 selection:bg-sky-500/30 selection:text-sky-200">
      <TopProgressBar />
      <ToastContainer />
      <Sidebar />
      <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${sidebarCollapsed ? 'ml-[68px]' : 'ml-[236px]'}`}>
        <Header />
        <main className="p-5 max-w-[1600px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

'use client';

import { usePathname } from 'next/navigation';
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
  const pathname = usePathname();
  const { sidebarCollapsed } = useUIStore();
  const isLobby = pathname === '/';

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-zinc-100 selection:bg-[#c8a96a]/30 selection:text-[#e6d5b2]">
      <TopProgressBar />
      <ToastContainer />
      <Sidebar />
      <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${sidebarCollapsed ? 'ml-[68px]' : 'ml-[236px]'}`}>
        <Header />
        <main className={isLobby ? 'p-0 w-full h-[calc(100vh-3.5rem)]' : 'p-5 max-w-[1600px] mx-auto'}>
          {children}
        </main>
      </div>
    </div>
  );
}

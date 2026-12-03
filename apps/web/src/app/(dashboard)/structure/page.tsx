'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function StructureRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/encyclopedia?tab=structure');
  }, [router]);

  return (
    <div className="min-h-[40vh] flex items-center justify-center font-mono text-xs text-[#94a3b8]">
      Redirecting Force Structure Registry to Unified Encyclopedia...
    </div>
  );
}

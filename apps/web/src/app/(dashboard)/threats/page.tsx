'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ThreatsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/encyclopedia?tab=threats');
  }, [router]);

  return (
    <div className="min-h-[40vh] flex items-center justify-center font-mono text-xs text-[#94a3b8]">
      Redirecting Threat Catalog to Unified Encyclopedia...
    </div>
  );
}

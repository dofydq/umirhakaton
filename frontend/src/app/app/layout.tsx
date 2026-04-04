'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DeskLayout from '@/components/layout/DeskLayout';
import { getAccessToken } from '@/lib/auth';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.replace('/login');
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  if (!isAuthorized) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#05070b]">
        <div className="animate-pulse font-mono text-sm uppercase tracking-widest text-cyan-500">
          [ AUTH_VERIFYING... ]
        </div>
      </div>
    );
  }

  return <DeskLayout>{children}</DeskLayout>;
}

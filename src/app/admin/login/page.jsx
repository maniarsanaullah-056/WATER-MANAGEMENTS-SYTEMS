'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLoader from './DashboardLoader';

export default function AdminLoginPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return <main aria-busy="true"><DashboardLoader /></main>;
}
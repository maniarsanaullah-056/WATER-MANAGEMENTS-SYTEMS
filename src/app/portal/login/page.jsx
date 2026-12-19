'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLoader from '../../admin/login/DashboardLoader';

export default function PortalLoginPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return <main aria-busy="true"><DashboardLoader /></main>;
}
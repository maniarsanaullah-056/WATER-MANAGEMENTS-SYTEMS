'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return <main className="water-auth"><p role="status" className="mx-auto">Opening your dashboard…</p></main>;
}

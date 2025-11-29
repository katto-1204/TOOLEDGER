// app/(dashboard)/page.tsx
'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {session?.user?.name}!</h1>
          <p className="mt-2 text-gray-600">
            {session?.user?.role === 'ADMIN' ? 'Admin' : 'Student'} Dashboard
          </p>
          
          {/* Add your dashboard content here */}
        </div>
      </div>
    </div>
  );
}
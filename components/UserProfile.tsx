// components/UserProfile.tsx
'use client';

import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';

export function UserProfile() {
  const { data: session } = useSession();

  if (!session) return null;

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex items-center space-x-4">
        <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
          {session.user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <div>
          <h3 className="text-lg font-medium text-gray-900">{session.user?.name}</h3>
          <p className="text-sm text-gray-500">{session.user?.email}</p>
          <p className="text-xs text-gray-500 mt-1">
            {session.user?.role === 'ADMIN' ? 'Administrator' : 'Student'}
          </p>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Account</h4>
        <ul className="space-y-2">
          <li>
            <Link
              href="/profile"
              className="text-sm text-indigo-600 hover:text-indigo-900"
            >
              View Profile
            </Link>
          </li>
          <li>
            <button
              onClick={() => signOut()}
              className="text-sm text-red-600 hover:text-red-900"
            >
              Sign out
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}
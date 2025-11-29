// components/BorrowRequestsList.tsx
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface BorrowRequest {
  id: string;
  status: string;
  borrowDate: string;
  returnDate: string;
  equipment: {
    name: string;
  };
  user: {
    name: string;
    email: string;
  };
}

export function BorrowRequestsList() {
  const { data: session } = useSession();
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await fetch('/api/borrow');
        if (!response.ok) {
          throw new Error('Failed to fetch borrow requests');
        }
        const data = await response.json();
        setRequests(data);
      } catch (err) {
        setError('Failed to load borrow requests');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    if (session?.user) {
      fetchRequests();
    }
  }, [session]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div>
      <h2>Borrow Requests</h2>
      {requests.map((request) => (
        <div key={request.id} className="border p-4 my-2">
          <p>Equipment: {request.equipment.name}</p>
          <p>Status: {request.status}</p>
          <p>Borrow Date: {new Date(request.borrowDate).toLocaleDateString()}</p>
          <p>Return Date: {new Date(request.returnDate).toLocaleDateString()}</p>
        </div>
      ))}
    </div>
  );
}
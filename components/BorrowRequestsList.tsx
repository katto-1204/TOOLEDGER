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

export default function BorrowRequestsList() {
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
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Borrow Requests</h2>
      {requests.map((request) => (
        <div key={request.id} className="border rounded-lg p-4">
          <p className="font-medium">{request.equipment.name}</p>
          <p className="text-sm text-gray-600">Status: {request.status}</p>
          <p className="text-sm text-gray-600">
            Borrow Date: {new Date(request.borrowDate).toLocaleDateString()}
          </p>
          <p className="text-sm text-gray-600">
            Return Date: {new Date(request.returnDate).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  );
}
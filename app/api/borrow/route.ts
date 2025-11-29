// app/api/borrow/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { sendEmail } from '@/lib/email';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const borrows = await prisma.borrow.findMany({
      include: {
        equipment: true,
        user: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(borrows);
  } catch (error) {
    console.error('Error fetching borrows:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { equipmentId, borrowDate, returnDate, notes } = await request.json();

    const borrow = await prisma.borrow.create({
      data: {
        equipmentId,
        userId: session.user.id,
        borrowDate: new Date(borrowDate),
        returnDate: new Date(returnDate),
        status: 'PENDING',
        notes,
      },
      include: {
        equipment: true,
        user: true,
      },
    });

    // Send email notification
    const adminEmail = 'admin@example.com'; // Replace with actual admin email
    await sendEmail(
      adminEmail,
      'New Borrow Request',
      `A new borrow request has been submitted:
      
      User: ${borrow.user.name}
      Equipment: ${borrow.equipment.name}
      Borrow Date: ${borrow.borrowDate.toLocaleDateString()}
      Return Date: ${borrow.returnDate.toLocaleDateString()}
      Notes: ${borrow.notes || 'None'}`
    );

    return NextResponse.json(borrow);
  } catch (error) {
    console.error('Error creating borrow request:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
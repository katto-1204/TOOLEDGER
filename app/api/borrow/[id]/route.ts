// app/api/borrow/[id]/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { sendEmail } from '@/lib/email';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { status } = await request.json();
    
    if (!['APPROVED', 'REJECTED', 'RETURNED'].includes(status)) {
      return new NextResponse('Invalid status', { status: 400 });
    }

    const borrow = await prisma.borrow.update({
      where: { id: params.id },
      data: { 
        status,
        ...(status === 'RETURNED' ? { returnedAt: new Date() } : {}),
      },
      include: {
        equipment: true,
        user: true,
      },
    });

    // Send email notification based on status
    let emailSubject = '';
    let emailBody = '';

    if (status === 'APPROVED') {
      emailSubject = 'Borrow Request Approved';
      emailBody = `Your borrow request has been approved.
      
Details:
- Equipment: ${borrow.equipment.name}
- Borrow Date: ${new Date(borrow.borrowDate).toLocaleDateString()}
- Return Date: ${new Date(borrow.returnDate).toLocaleDateString()}

Please pick up the equipment on time. Thank you!`;
    } else if (status === 'REJECTED') {
      emailSubject = 'Borrow Request Rejected';
      emailBody = `We're sorry, but your borrow request has been rejected.
      
Details:
- Equipment: ${borrow.equipment.name}
- Requested Dates: ${new Date(borrow.borrowDate).toLocaleDateString()} to ${new Date(borrow.returnDate).toLocaleDateString()}

Please contact the administrator for more information.`;
    } else if (status === 'RETURNED') {
      emailSubject = 'Equipment Return Confirmation';
      emailBody = `Your equipment has been marked as returned.
      
Details:
- Equipment: ${borrow.equipment.name}
- Borrowed On: ${new Date(borrow.borrowDate).toLocaleDateString()}
- Returned On: ${new Date().toLocaleDateString()}

Thank you for using our service!`;
    }

    if (emailSubject && emailBody) {
      await sendEmail(
        borrow.user.email,
        emailSubject,
        emailBody
      );
    }

    return NextResponse.json(borrow);
  } catch (error) {
    console.error('Error updating borrow request:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/db/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const okr = await prisma.oKR.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, name: true, image: true, email: true },
        },
        keyResults: {
          orderBy: { createdAt: 'asc' },
        },
        projectLinks: {
          include: {
            project: {
              select: { id: true, name: true, status: true },
            },
          },
        },
        children: {
          include: {
            owner: {
              select: { id: true, name: true },
            },
          },
        },
        parent: {
          select: { id: true, objective: true },
        },
      },
    });

    if (!okr) {
      return NextResponse.json({ error: 'OKR not found' }, { status: 404 });
    }

    return NextResponse.json(okr);
  } catch (error) {
    console.error('Error fetching OKR:', error);
    return NextResponse.json({ error: 'Failed to fetch OKR' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const data = await request.json();

    // Update key result progress if provided
    if (data.keyResultUpdates) {
      for (const update of data.keyResultUpdates) {
        await prisma.keyResult.update({
          where: { id: update.id },
          data: { currentValue: update.currentValue },
        });
      }
    }

    const okr = await prisma.oKR.update({
      where: { id },
      data: {
        ...(data.objective && { objective: data.objective }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.cycle && { cycle: data.cycle }),
        ...(data.progress !== undefined && { progress: data.progress }),
        ...(data.startDate !== undefined && { startDate: data.startDate ? new Date(data.startDate) : null }),
        ...(data.endDate !== undefined && { endDate: data.endDate ? new Date(data.endDate) : null }),
      },
      include: {
        keyResults: true,
        owner: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    return NextResponse.json(okr);
  } catch (error) {
    console.error('Error updating OKR:', error);
    return NextResponse.json({ error: 'Failed to update OKR' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.oKR.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting OKR:', error);
    return NextResponse.json({ error: 'Failed to delete OKR' }, { status: 500 });
  }
}

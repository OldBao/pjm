import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/db/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const cycle = searchParams.get('cycle');
    const ownerId = searchParams.get('ownerId');

    // Get user's workspace
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { workspaceId: true },
    });

    if (!user?.workspaceId) {
      return NextResponse.json([]);
    }

    const okrs = await prisma.oKR.findMany({
      where: {
        workspaceId: user.workspaceId,
        ...(cycle && { cycle }),
        ...(ownerId && { ownerId }),
      },
      include: {
        owner: {
          select: { id: true, name: true, image: true },
        },
        keyResults: {
          orderBy: { createdAt: 'asc' },
        },
        projectLinks: {
          include: {
            project: {
              select: { id: true, name: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate progress for each OKR based on key results
    const okrsWithProgress = okrs.map((okr) => {
      const keyResultProgress = okr.keyResults.map((kr) => {
        const progress = kr.targetValue > 0 ? (kr.currentValue / kr.targetValue) * 100 : 0;
        return Math.min(progress, 100);
      });

      const avgProgress =
        keyResultProgress.length > 0
          ? Math.round(keyResultProgress.reduce((a, b) => a + b, 0) / keyResultProgress.length)
          : 0;

      return {
        ...okr,
        progress: avgProgress,
      };
    });

    return NextResponse.json(okrsWithProgress);
  } catch (error) {
    console.error('Error fetching OKRs:', error);
    return NextResponse.json({ error: 'Failed to fetch OKRs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { objective, description, cycle, keyResults, startDate, endDate } = await request.json();

    if (!objective) {
      return NextResponse.json({ error: 'Objective is required' }, { status: 400 });
    }

    // Get user's workspace
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { workspaceId: true },
    });

    if (!user?.workspaceId) {
      return NextResponse.json({ error: 'No workspace found' }, { status: 400 });
    }

    const okr = await prisma.oKR.create({
      data: {
        objective,
        description,
        cycle: cycle || `Q${Math.ceil((new Date().getMonth() + 1) / 3)}-${new Date().getFullYear()}`,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        ownerId: session.user.id,
        workspaceId: user.workspaceId,
        keyResults: keyResults
          ? {
              create: keyResults.map((kr: { title: string; targetValue: number; unit?: string }) => ({
                title: kr.title,
                targetValue: kr.targetValue,
                unit: kr.unit,
              })),
            }
          : undefined,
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
    console.error('Error creating OKR:', error);
    return NextResponse.json({ error: 'Failed to create OKR' }, { status: 500 });
  }
}

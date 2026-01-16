import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/db/prisma';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's workspace
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { workspaceId: true },
    });

    if (!user?.workspaceId) {
      return NextResponse.json([]);
    }

    // Get all members of the workspace with their task counts
    const members = await prisma.user.findMany({
      where: { workspaceId: user.workspaceId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        createdAt: true,
        assignedTasks: {
          select: {
            id: true,
            status: true,
            priority: true,
          },
        },
      },
    });

    // Calculate workload and stats for each member
    const membersWithStats = members.map((member) => {
      const tasks = member.assignedTasks;
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter((t) => t.status === 'DONE').length;
      const inProgressTasks = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
      const todoTasks = tasks.filter((t) => t.status === 'TODO').length;

      return {
        id: member.id,
        name: member.name,
        email: member.email,
        image: member.image,
        role: member.role,
        createdAt: member.createdAt,
        stats: {
          totalTasks,
          completedTasks,
          inProgressTasks,
          todoTasks,
          completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        },
      };
    });

    return NextResponse.json(membersWithStats);
  } catch (error) {
    console.error('Error fetching team:', error);
    return NextResponse.json({ error: 'Failed to fetch team' }, { status: 500 });
  }
}

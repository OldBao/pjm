import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/db/prisma';
import { ProjectStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as ProjectStatus | null;
    const workspaceId = searchParams.get('workspaceId');

    // Get user's workspace
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { workspaceId: true },
    });

    if (!user?.workspaceId && !workspaceId) {
      return NextResponse.json([]);
    }

    const projects = await prisma.project.findMany({
      where: {
        workspaceId: workspaceId || user?.workspaceId || undefined,
        ...(status && { status }),
      },
      include: {
        _count: {
          select: { tasks: true },
        },
        tasks: {
          select: {
            status: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Calculate progress for each project
    const projectsWithProgress = projects.map((project) => {
      const totalTasks = project.tasks.length;
      const completedTasks = project.tasks.filter((t) => t.status === 'DONE').length;
      const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return {
        ...project,
        progress,
        taskCount: project._count.tasks,
        completedTaskCount: completedTasks,
      };
    });

    return NextResponse.json(projectsWithProgress);
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, status, startDate, endDate, workspaceId } = await request.json();

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    // Get user's workspace if not provided
    let targetWorkspaceId = workspaceId;
    if (!targetWorkspaceId) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { workspaceId: true },
      });
      targetWorkspaceId = user?.workspaceId;
    }

    if (!targetWorkspaceId) {
      return NextResponse.json({ error: 'No workspace found' }, { status: 400 });
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        status: status || 'PLANNING',
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        workspaceId: targetWorkspaceId,
      },
    });

    return NextResponse.json(project);
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}

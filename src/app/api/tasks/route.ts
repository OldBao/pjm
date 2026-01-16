import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/db/prisma';
import { TaskStatus, Priority } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status') as TaskStatus | null;
    const priority = searchParams.get('priority') as Priority | null;
    const assigneeId = searchParams.get('assigneeId');
    const columnId = searchParams.get('columnId');

    const tasks = await prisma.task.findMany({
      where: {
        ...(projectId && { projectId }),
        ...(status && { status }),
        ...(priority && { priority }),
        ...(assigneeId && { assigneeId }),
        ...(columnId && { columnId }),
      },
      include: {
        assignee: {
          select: { id: true, name: true, image: true, email: true },
        },
        project: {
          select: { id: true, name: true },
        },
        labels: {
          include: {
            label: true,
          },
        },
        _count: {
          select: { subtasks: true, comments: true },
        },
      },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      title,
      description,
      projectId,
      columnId,
      status,
      priority,
      dueDate,
      startDate,
      assigneeId,
      estimatedHours,
      parentId,
    } = await request.json();

    if (!title || !projectId) {
      return NextResponse.json({ error: 'Title and projectId are required' }, { status: 400 });
    }

    // Get the highest order in the column or project
    const maxOrderTask = await prisma.task.findFirst({
      where: columnId ? { columnId } : { projectId, columnId: null },
      orderBy: { order: 'desc' },
      select: { order: true },
    });
    const order = (maxOrderTask?.order ?? -1) + 1;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        projectId,
        columnId,
        status: status || 'TODO',
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        startDate: startDate ? new Date(startDate) : null,
        assigneeId,
        estimatedHours,
        parentId,
        creatorId: session.user.id,
        order,
      },
      include: {
        assignee: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}

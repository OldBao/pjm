import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/db/prisma';
import { startOfWeek, endOfWeek, subWeeks } from 'date-fns';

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
      return NextResponse.json({
        projects: { total: 0, active: 0, completed: 0 },
        tasks: { total: 0, todo: 0, inProgress: 0, done: 0, completionRate: 0 },
        okrs: { total: 0, avgProgress: 0 },
        team: { total: 0 },
        weeklyStats: [],
      });
    }

    // Get project stats
    const projects = await prisma.project.findMany({
      where: { workspaceId: user.workspaceId },
      select: { status: true },
    });

    const projectStats = {
      total: projects.length,
      active: projects.filter((p) => p.status === 'ACTIVE').length,
      completed: projects.filter((p) => p.status === 'COMPLETED').length,
      planning: projects.filter((p) => p.status === 'PLANNING').length,
    };

    // Get task stats
    const tasks = await prisma.task.findMany({
      where: {
        project: { workspaceId: user.workspaceId },
      },
      select: { status: true, createdAt: true, updatedAt: true },
    });

    const taskStats = {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === 'TODO').length,
      inProgress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
      inReview: tasks.filter((t) => t.status === 'IN_REVIEW').length,
      done: tasks.filter((t) => t.status === 'DONE').length,
      completionRate: tasks.length > 0
        ? Math.round((tasks.filter((t) => t.status === 'DONE').length / tasks.length) * 100)
        : 0,
    };

    // Get OKR stats
    const okrs = await prisma.oKR.findMany({
      where: { workspaceId: user.workspaceId },
      include: { keyResults: true },
    });

    const okrProgress = okrs.map((okr) => {
      if (okr.keyResults.length === 0) return 0;
      const avgProgress = okr.keyResults.reduce((acc, kr) => {
        const progress = kr.targetValue > 0 ? (kr.currentValue / kr.targetValue) * 100 : 0;
        return acc + Math.min(progress, 100);
      }, 0) / okr.keyResults.length;
      return avgProgress;
    });

    const okrStats = {
      total: okrs.length,
      avgProgress: okrProgress.length > 0
        ? Math.round(okrProgress.reduce((a, b) => a + b, 0) / okrProgress.length)
        : 0,
      keyResultsCount: okrs.reduce((acc, okr) => acc + okr.keyResults.length, 0),
    };

    // Get team stats
    const teamMembers = await prisma.user.count({
      where: { workspaceId: user.workspaceId },
    });

    // Get weekly stats (last 4 weeks)
    const weeklyStats = [];
    for (let i = 3; i >= 0; i--) {
      const weekStart = startOfWeek(subWeeks(new Date(), i));
      const weekEnd = endOfWeek(subWeeks(new Date(), i));

      const tasksCreated = await prisma.task.count({
        where: {
          project: { workspaceId: user.workspaceId },
          createdAt: { gte: weekStart, lte: weekEnd },
        },
      });

      const tasksCompleted = await prisma.task.count({
        where: {
          project: { workspaceId: user.workspaceId },
          status: 'DONE',
          updatedAt: { gte: weekStart, lte: weekEnd },
        },
      });

      weeklyStats.push({
        week: `Week ${4 - i}`,
        created: tasksCreated,
        completed: tasksCompleted,
      });
    }

    return NextResponse.json({
      projects: projectStats,
      tasks: taskStats,
      okrs: okrStats,
      team: { total: teamMembers },
      weeklyStats,
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return NextResponse.json({ error: 'Failed to fetch metrics' }, { status: 500 });
  }
}

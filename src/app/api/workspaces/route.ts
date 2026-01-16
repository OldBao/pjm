import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/db/prisma';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        workspace: {
          include: {
            members: {
              select: { id: true, name: true, email: true, image: true, role: true },
            },
            _count: {
              select: { projects: true },
            },
          },
        },
        ownedWorkspaces: {
          include: {
            members: {
              select: { id: true, name: true, email: true, image: true, role: true },
            },
            _count: {
              select: { projects: true },
            },
          },
        },
      },
    });

    const workspaces = [
      ...(user?.workspace ? [user.workspace] : []),
      ...(user?.ownedWorkspaces || []),
    ].filter((w, i, arr) => arr.findIndex((x) => x.id === w.id) === i);

    return NextResponse.json(workspaces);
  } catch (error) {
    console.error('Error fetching workspaces:', error);
    return NextResponse.json({ error: 'Failed to fetch workspaces' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description } = await request.json();

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const workspace = await prisma.workspace.create({
      data: {
        name,
        description,
        ownerId: session.user.id,
        members: {
          connect: { id: session.user.id },
        },
      },
    });

    // Update user's workspace
    await prisma.user.update({
      where: { id: session.user.id },
      data: { workspaceId: workspace.id, role: 'ADMIN' },
    });

    return NextResponse.json(workspace);
  } catch (error) {
    console.error('Error creating workspace:', error);
    return NextResponse.json({ error: 'Failed to create workspace' }, { status: 500 });
  }
}

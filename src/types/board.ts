export interface BoardTask {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: Priority;
  order: number;
  dueDate?: Date | null;
  columnId?: string | null;
  assignee?: {
    id: string;
    name?: string | null;
    image?: string | null;
  } | null;
  labels?: Array<{
    label: {
      id: string;
      name: string;
      color: string;
    };
  }>;
  _count?: {
    subtasks: number;
    comments: number;
  };
}

export interface BoardColumn {
  id: string;
  name: string;
  order: number;
  tasks: BoardTask[];
}

export interface Board {
  id: string;
  name: string;
  projectId: string;
  columns: BoardColumn[];
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export const DEFAULT_COLUMNS: Omit<BoardColumn, 'id' | 'tasks'>[] = [
  { name: 'To Do', order: 0 },
  { name: 'In Progress', order: 1 },
  { name: 'In Review', order: 2 },
  { name: 'Done', order: 3 },
];

export const STATUS_TO_COLUMN: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  DONE: 'Done',
};

export const COLUMN_TO_STATUS: Record<string, TaskStatus> = {
  'To Do': 'TODO',
  'In Progress': 'IN_PROGRESS',
  'In Review': 'IN_REVIEW',
  'Done': 'DONE',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  LOW: '#8BC34A',
  MEDIUM: '#2196F3',
  HIGH: '#FF9800',
  URGENT: '#F44336',
};

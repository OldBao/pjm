'use client';

import { useState, useEffect } from 'react';
import { Box, CircularProgress, Typography, Button } from '@mui/material';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import AddIcon from '@mui/icons-material/Add';
import BoardColumn from './BoardColumn';
import TaskDialog from './TaskDialog';
import { BoardColumn as BoardColumnType, BoardTask, DEFAULT_COLUMNS, COLUMN_TO_STATUS } from '@/types/board';

interface KanbanBoardProps {
  projectId?: string;
}

export default function KanbanBoard({ projectId }: KanbanBoardProps) {
  const [columns, setColumns] = useState<BoardColumnType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<BoardTask | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTaskColumnId, setNewTaskColumnId] = useState<string | null>(null);

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const url = projectId ? `/api/tasks?projectId=${projectId}` : '/api/tasks';
      const response = await fetch(url);
      const tasks: BoardTask[] = await response.json();

      // Group tasks by status into columns
      const columnMap = new Map<string, BoardColumnType>();

      DEFAULT_COLUMNS.forEach((col, index) => {
        columnMap.set(col.name, {
          id: `column-${index}`,
          name: col.name,
          order: col.order,
          tasks: [],
        });
      });

      tasks.forEach((task) => {
        const statusName = getColumnNameFromStatus(task.status);
        const column = columnMap.get(statusName);
        if (column) {
          column.tasks.push(task);
        }
      });

      // Sort tasks within each column by order
      columnMap.forEach((column) => {
        column.tasks.sort((a, b) => a.order - b.order);
      });

      setColumns(Array.from(columnMap.values()).sort((a, b) => a.order - b.order));
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const getColumnNameFromStatus = (status: string) => {
    switch (status) {
      case 'TODO':
        return 'To Do';
      case 'IN_PROGRESS':
        return 'In Progress';
      case 'IN_REVIEW':
        return 'In Review';
      case 'DONE':
        return 'Done';
      default:
        return 'To Do';
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const sourceColumn = columns.find((col) => col.id === source.droppableId);
    const destColumn = columns.find((col) => col.id === destination.droppableId);

    if (!sourceColumn || !destColumn) return;

    const task = sourceColumn.tasks[source.index];

    // Update local state optimistically
    const newColumns = [...columns];
    const sourceColIndex = newColumns.findIndex((col) => col.id === source.droppableId);
    const destColIndex = newColumns.findIndex((col) => col.id === destination.droppableId);

    newColumns[sourceColIndex] = {
      ...sourceColumn,
      tasks: sourceColumn.tasks.filter((_, i) => i !== source.index),
    };

    const newDestTasks = [...newColumns[destColIndex].tasks];
    newDestTasks.splice(destination.index, 0, task);

    newColumns[destColIndex] = {
      ...newColumns[destColIndex],
      tasks: newDestTasks,
    };

    setColumns(newColumns);

    // Update task status on the server
    try {
      const newStatus = COLUMN_TO_STATUS[destColumn.name];
      await fetch(`/api/tasks/${draggableId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          order: destination.index,
        }),
      });
    } catch (error) {
      console.error('Error updating task:', error);
      // Revert on error
      fetchTasks();
    }
  };

  const handleTaskClick = (task: BoardTask) => {
    setSelectedTask(task);
    setDialogOpen(true);
  };

  const handleAddTask = (columnId: string) => {
    setNewTaskColumnId(columnId);
    setSelectedTask(null);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedTask(null);
    setNewTaskColumnId(null);
  };

  const handleTaskSave = async () => {
    await fetchTasks();
    handleDialogClose();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            p: 2,
            overflowX: 'auto',
            minHeight: 'calc(100vh - 150px)',
          }}
        >
          {columns.map((column) => (
            <BoardColumn
              key={column.id}
              column={column}
              onTaskClick={handleTaskClick}
              onAddTask={handleAddTask}
            />
          ))}
        </Box>
      </DragDropContext>

      <TaskDialog
        open={dialogOpen}
        task={selectedTask}
        projectId={projectId}
        columnName={newTaskColumnId ? columns.find((c) => c.id === newTaskColumnId)?.name : undefined}
        onClose={handleDialogClose}
        onSave={handleTaskSave}
      />
    </>
  );
}

'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Chip,
  CircularProgress,
  Tooltip,
  IconButton,
} from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  isWeekend,
  addMonths,
  subMonths,
  differenceInDays,
  isWithinInterval,
  isSameDay,
} from 'date-fns';
import { PRIORITY_COLORS, Priority } from '@/types/board';

interface GanttTask {
  id: string;
  title: string;
  startDate?: Date | null;
  dueDate?: Date | null;
  status: string;
  priority: Priority;
  assignee?: {
    id: string;
    name?: string | null;
    image?: string | null;
  } | null;
  project?: {
    id: string;
    name: string;
  } | null;
}

interface GanttChartProps {
  projectId?: string;
}

const DAY_WIDTH = 40;
const ROW_HEIGHT = 48;

export default function GanttChart({ projectId }: GanttChartProps) {
  const [tasks, setTasks] = useState<GanttTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const url = projectId ? `/api/tasks?projectId=${projectId}` : '/api/tasks';
      const response = await fetch(url);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const days = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const getTaskPosition = (task: GanttTask) => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);

    const taskStart = task.startDate ? new Date(task.startDate) : null;
    const taskEnd = task.dueDate ? new Date(task.dueDate) : null;

    if (!taskStart && !taskEnd) return null;

    const effectiveStart = taskStart || taskEnd!;
    const effectiveEnd = taskEnd || taskStart!;

    // Check if task overlaps with current month
    if (effectiveEnd < start || effectiveStart > end) return null;

    const displayStart = effectiveStart < start ? start : effectiveStart;
    const displayEnd = effectiveEnd > end ? end : effectiveEnd;

    const left = differenceInDays(displayStart, start) * DAY_WIDTH;
    const width = (differenceInDays(displayEnd, displayStart) + 1) * DAY_WIDTH;

    return { left, width };
  };

  const handlePreviousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  const tasksWithDates = tasks.filter((t) => t.startDate || t.dueDate);

  return (
    <Box sx={{ overflow: 'hidden' }}>
      {/* Header with month navigation */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton onClick={handlePreviousMonth}>
            <ChevronLeftIcon />
          </IconButton>
          <Typography variant="h6" sx={{ minWidth: 150, textAlign: 'center' }}>
            {format(currentMonth, 'MMMM yyyy')}
          </Typography>
          <IconButton onClick={handleNextMonth}>
            <ChevronRightIcon />
          </IconButton>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', overflow: 'auto' }}>
        {/* Task list sidebar */}
        <Paper
          sx={{
            width: 300,
            minWidth: 300,
            flexShrink: 0,
            borderRight: 1,
            borderColor: 'divider',
          }}
        >
          <Box
            sx={{
              height: 48,
              borderBottom: 1,
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              px: 2,
            }}
          >
            <Typography variant="subtitle2" fontWeight={600}>
              Tasks
            </Typography>
          </Box>

          {tasksWithDates.map((task) => (
            <Box
              key={task.id}
              sx={{
                height: ROW_HEIGHT,
                borderBottom: 1,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                px: 2,
                gap: 1,
              }}
            >
              {task.assignee && (
                <Avatar
                  src={task.assignee.image || undefined}
                  sx={{ width: 24, height: 24, fontSize: '0.75rem' }}
                >
                  {task.assignee.name?.charAt(0)}
                </Avatar>
              )}
              <Typography variant="body2" noWrap sx={{ flex: 1 }}>
                {task.title}
              </Typography>
              <Chip
                size="small"
                label={task.priority}
                sx={{
                  height: 20,
                  fontSize: '0.6rem',
                  backgroundColor: PRIORITY_COLORS[task.priority],
                  color: 'white',
                }}
              />
            </Box>
          ))}

          {tasksWithDates.length === 0 && (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography color="text.secondary">
                No tasks with dates
              </Typography>
            </Box>
          )}
        </Paper>

        {/* Timeline */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {/* Day headers */}
          <Box
            sx={{
              display: 'flex',
              height: 48,
              borderBottom: 1,
              borderColor: 'divider',
              minWidth: days.length * DAY_WIDTH,
            }}
          >
            {days.map((day) => (
              <Box
                key={day.toISOString()}
                sx={{
                  width: DAY_WIDTH,
                  minWidth: DAY_WIDTH,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRight: 1,
                  borderColor: 'divider',
                  backgroundColor: isWeekend(day) ? 'grey.100' : 'transparent',
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {format(day, 'EEE')}
                </Typography>
                <Typography
                  variant="caption"
                  fontWeight={isSameDay(day, new Date()) ? 600 : 400}
                  color={isSameDay(day, new Date()) ? 'primary.main' : 'text.primary'}
                >
                  {format(day, 'd')}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Task bars */}
          {tasksWithDates.map((task) => {
            const position = getTaskPosition(task);

            return (
              <Box
                key={task.id}
                sx={{
                  height: ROW_HEIGHT,
                  borderBottom: 1,
                  borderColor: 'divider',
                  position: 'relative',
                  minWidth: days.length * DAY_WIDTH,
                }}
              >
                {/* Weekend backgrounds */}
                {days.map((day) => (
                  <Box
                    key={day.toISOString()}
                    sx={{
                      position: 'absolute',
                      left: differenceInDays(day, days[0]) * DAY_WIDTH,
                      width: DAY_WIDTH,
                      height: '100%',
                      backgroundColor: isWeekend(day) ? 'grey.50' : 'transparent',
                      borderRight: 1,
                      borderColor: 'divider',
                    }}
                  />
                ))}

                {/* Task bar */}
                {position && (
                  <Tooltip title={`${task.title} (${task.status})`}>
                    <Box
                      sx={{
                        position: 'absolute',
                        left: position.left,
                        width: position.width - 4,
                        top: 8,
                        height: ROW_HEIGHT - 16,
                        backgroundColor: PRIORITY_COLORS[task.priority],
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        px: 1,
                        cursor: 'pointer',
                        '&:hover': {
                          opacity: 0.8,
                        },
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'white',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {task.title}
                      </Typography>
                    </Box>
                  </Tooltip>
                )}
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

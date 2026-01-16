'use client';

import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Draggable } from '@hello-pangea/dnd';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CommentIcon from '@mui/icons-material/Comment';
import ChecklistIcon from '@mui/icons-material/Checklist';
import { format, isPast, isToday } from 'date-fns';
import { BoardTask, PRIORITY_COLORS } from '@/types/board';

interface TaskCardProps {
  task: BoardTask;
  index: number;
  onClick?: (task: BoardTask) => void;
}

export default function TaskCard({ task, index, onClick }: TaskCardProps) {
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));
  const isDueToday = task.dueDate && isToday(new Date(task.dueDate));

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick?.(task)}
          sx={{
            mb: 1,
            cursor: 'pointer',
            backgroundColor: snapshot.isDragging ? 'action.selected' : 'background.paper',
            boxShadow: snapshot.isDragging ? 4 : 1,
            '&:hover': {
              boxShadow: 2,
            },
          }}
        >
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
              <Typography variant="body2" fontWeight={500} sx={{ flex: 1 }}>
                {task.title}
              </Typography>
              <Chip
                size="small"
                label={task.priority}
                sx={{
                  height: 20,
                  fontSize: '0.65rem',
                  backgroundColor: PRIORITY_COLORS[task.priority],
                  color: 'white',
                  ml: 1,
                }}
              />
            </Box>

            {task.labels && task.labels.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                {task.labels.map(({ label }) => (
                  <Chip
                    key={label.id}
                    size="small"
                    label={label.name}
                    sx={{
                      height: 18,
                      fontSize: '0.6rem',
                      backgroundColor: label.color,
                      color: 'white',
                    }}
                  />
                ))}
              </Box>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {task.dueDate && (
                  <Tooltip title={format(new Date(task.dueDate), 'PPP')}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        color: isOverdue ? 'error.main' : isDueToday ? 'warning.main' : 'text.secondary',
                      }}
                    >
                      <CalendarTodayIcon sx={{ fontSize: 14 }} />
                      <Typography variant="caption">
                        {format(new Date(task.dueDate), 'MMM d')}
                      </Typography>
                    </Box>
                  </Tooltip>
                )}

                {task._count && task._count.subtasks > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                    <ChecklistIcon sx={{ fontSize: 14 }} />
                    <Typography variant="caption">{task._count.subtasks}</Typography>
                  </Box>
                )}

                {task._count && task._count.comments > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                    <CommentIcon sx={{ fontSize: 14 }} />
                    <Typography variant="caption">{task._count.comments}</Typography>
                  </Box>
                )}
              </Box>

              {task.assignee && (
                <Tooltip title={task.assignee.name || 'Unassigned'}>
                  <Avatar
                    src={task.assignee.image || undefined}
                    sx={{ width: 24, height: 24, fontSize: '0.75rem' }}
                  >
                    {task.assignee.name?.charAt(0)}
                  </Avatar>
                </Tooltip>
              )}
            </Box>
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
}

'use client';

import { Box, Paper, Typography, IconButton, Button } from '@mui/material';
import { Droppable } from '@hello-pangea/dnd';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import TaskCard from './TaskCard';
import { BoardColumn as BoardColumnType, BoardTask } from '@/types/board';

interface BoardColumnProps {
  column: BoardColumnType;
  onTaskClick?: (task: BoardTask) => void;
  onAddTask?: (columnId: string) => void;
}

export default function BoardColumn({ column, onTaskClick, onAddTask }: BoardColumnProps) {
  return (
    <Paper
      sx={{
        width: 300,
        minWidth: 300,
        maxHeight: 'calc(100vh - 200px)',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'grey.100',
      }}
    >
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {column.name}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              backgroundColor: 'grey.300',
              px: 1,
              py: 0.25,
              borderRadius: 1,
            }}
          >
            {column.tasks.length}
          </Typography>
        </Box>
        <Box>
          <IconButton size="small" onClick={() => onAddTask?.(column.id)}>
            <AddIcon fontSize="small" />
          </IconButton>
          <IconButton size="small">
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.droppableProps}
            sx={{
              flex: 1,
              p: 1,
              overflow: 'auto',
              minHeight: 100,
              backgroundColor: snapshot.isDraggingOver ? 'action.hover' : 'transparent',
              transition: 'background-color 0.2s ease',
            }}
          >
            {column.tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onClick={onTaskClick}
              />
            ))}
            {provided.placeholder}
          </Box>
        )}
      </Droppable>

      <Box sx={{ p: 1 }}>
        <Button
          startIcon={<AddIcon />}
          fullWidth
          sx={{ justifyContent: 'flex-start' }}
          onClick={() => onAddTask?.(column.id)}
        >
          Add a card
        </Button>
      </Box>
    </Paper>
  );
}

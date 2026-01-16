'use client';

import { Box, Chip } from '@mui/material';
import AddTaskIcon from '@mui/icons-material/AddTask';
import FolderIcon from '@mui/icons-material/Folder';
import GroupIcon from '@mui/icons-material/Group';
import ChecklistIcon from '@mui/icons-material/Checklist';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import SummarizeIcon from '@mui/icons-material/Summarize';
import { QUICK_ACTIONS, QuickAction } from '@/types/chat';

const iconMap: { [key: string]: React.ElementType } = {
  add_task: AddTaskIcon,
  folder: FolderIcon,
  group: GroupIcon,
  checklist: ChecklistIcon,
  target: TrackChangesIcon,
  summarize: SummarizeIcon,
};

interface QuickActionsProps {
  onSelect: (action: QuickAction) => void;
}

export default function QuickActions({ onSelect }: QuickActionsProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 1,
        justifyContent: 'center',
        py: 2,
      }}
    >
      {QUICK_ACTIONS.map((action) => {
        const Icon = action.icon ? iconMap[action.icon] : null;
        return (
          <Chip
            key={action.label}
            label={action.label}
            icon={Icon ? <Icon /> : undefined}
            onClick={() => onSelect(action)}
            variant="outlined"
            clickable
            sx={{
              '&:hover': {
                backgroundColor: 'primary.light',
                color: 'primary.contrastText',
              },
            }}
          />
        );
      })}
    </Box>
  );
}

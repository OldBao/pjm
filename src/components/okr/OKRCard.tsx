'use client';

import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  LinearProgress,
  Chip,
  IconButton,
  Collapse,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useState } from 'react';

interface KeyResult {
  id: string;
  title: string;
  targetValue: number;
  currentValue: number;
  unit?: string | null;
}

interface OKR {
  id: string;
  objective: string;
  description?: string | null;
  cycle: string;
  progress: number;
  owner: {
    id: string;
    name?: string | null;
    image?: string | null;
  };
  keyResults: KeyResult[];
}

interface OKRCardProps {
  okr: OKR;
  onClick?: () => void;
}

export default function OKRCard({ okr, onClick }: OKRCardProps) {
  const [expanded, setExpanded] = useState(false);

  const getProgressColor = (progress: number) => {
    if (progress >= 70) return 'success';
    if (progress >= 40) return 'warning';
    return 'error';
  };

  return (
    <Card
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { boxShadow: 3 } : {},
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Chip label={okr.cycle} size="small" variant="outlined" />
              <Typography variant="body2" color="text.secondary">
                {okr.keyResults.length} Key Results
              </Typography>
            </Box>
            <Typography variant="h6" onClick={onClick}>
              {okr.objective}
            </Typography>
            {okr.description && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {okr.description}
              </Typography>
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar src={okr.owner.image || undefined} sx={{ width: 32, height: 32 }}>
              {okr.owner.name?.charAt(0)}
            </Avatar>
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Overall Progress
            </Typography>
            <Typography variant="body2" fontWeight={600} color={`${getProgressColor(okr.progress)}.main`}>
              {okr.progress}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={okr.progress}
            color={getProgressColor(okr.progress)}
            sx={{ height: 8, borderRadius: 1 }}
          />
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
          }}
          onClick={() => setExpanded(!expanded)}
        >
          <Typography variant="body2" color="primary">
            {expanded ? 'Hide' : 'Show'} Key Results
          </Typography>
          <IconButton size="small">
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>

        <Collapse in={expanded}>
          <Box sx={{ mt: 2 }}>
            {okr.keyResults.map((kr) => {
              const progress = kr.targetValue > 0 ? (kr.currentValue / kr.targetValue) * 100 : 0;
              return (
                <Box key={kr.id} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2">{kr.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {kr.currentValue} / {kr.targetValue} {kr.unit || ''}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(progress, 100)}
                    color={getProgressColor(Math.min(progress, 100))}
                    sx={{ height: 4, borderRadius: 1 }}
                  />
                </Box>
              );
            })}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}

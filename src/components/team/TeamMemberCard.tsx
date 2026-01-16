'use client';

import {
  Card,
  CardContent,
  Avatar,
  Typography,
  Box,
  Chip,
  LinearProgress,
} from '@mui/material';

interface TeamMemberStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  completionRate: number;
}

interface TeamMember {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
  role: string;
  stats: TeamMemberStats;
}

interface TeamMemberCardProps {
  member: TeamMember;
}

const roleColors: Record<string, 'error' | 'warning' | 'default'> = {
  ADMIN: 'error',
  MANAGER: 'warning',
  MEMBER: 'default',
};

export default function TeamMemberCard({ member }: TeamMemberCardProps) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar
            src={member.image || undefined}
            sx={{ width: 56, height: 56 }}
          >
            {member.name?.charAt(0) || member.email.charAt(0)}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6">{member.name || 'Unnamed'}</Typography>
            <Typography variant="body2" color="text.secondary">
              {member.email}
            </Typography>
          </Box>
          <Chip
            label={member.role}
            size="small"
            color={roleColors[member.role] || 'default'}
          />
        </Box>

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              Task Completion
            </Typography>
            <Typography variant="body2" fontWeight={500}>
              {member.stats.completionRate}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={member.stats.completionRate}
            sx={{ height: 6, borderRadius: 1 }}
          />
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" color="primary">
              {member.stats.todoTasks}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              To Do
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" color="info.main">
              {member.stats.inProgressTasks}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              In Progress
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" color="success.main">
              {member.stats.completedTasks}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Done
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6">
              {member.stats.totalTasks}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

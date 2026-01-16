'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import TeamMemberCard from '@/components/team/TeamMemberCard';

interface TeamMember {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
  role: string;
  stats: {
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    todoTasks: number;
    completionRate: number;
  };
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/team');
      if (!response.ok) {
        throw new Error('Failed to fetch team');
      }
      const data = await response.json();
      setMembers(data);
    } catch (error) {
      console.error('Error fetching team:', error);
      setError('Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={600}>
          Team Members
        </Typography>
        <Button variant="contained" startIcon={<PersonAddIcon />}>
          Invite Member
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {members.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No team members yet
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Create a workspace or join one to see team members
          </Typography>
          <Button variant="contained">Create Workspace</Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {members.map((member) => (
            <Grid key={member.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <TeamMemberCard member={member} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

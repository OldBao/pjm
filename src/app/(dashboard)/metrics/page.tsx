'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import FolderIcon from '@mui/icons-material/Folder';
import TaskIcon from '@mui/icons-material/Task';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import GroupIcon from '@mui/icons-material/Group';

interface Metrics {
  projects: {
    total: number;
    active: number;
    completed: number;
    planning: number;
  };
  tasks: {
    total: number;
    todo: number;
    inProgress: number;
    inReview: number;
    done: number;
    completionRate: number;
  };
  okrs: {
    total: number;
    avgProgress: number;
    keyResultsCount: number;
  };
  team: {
    total: number;
  };
  weeklyStats: Array<{
    week: string;
    created: number;
    completed: number;
  }>;
}

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  color?: string;
}

function StatCard({ title, value, subtitle, icon, color = 'primary.main' }: StatCardProps) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={600}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              backgroundColor: `${color}15`,
              color: color,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function MetricsPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/metrics');
      if (response.ok) {
        const data = await response.json();
        setMetrics(data);
      }
    } catch (error) {
      console.error('Error fetching metrics:', error);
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

  if (!metrics) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="error">Failed to load metrics</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Overview of your workspace metrics
      </Typography>

      {/* Main Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Projects"
            value={metrics.projects.total}
            subtitle={`${metrics.projects.active} active`}
            icon={<FolderIcon />}
            color="primary.main"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Tasks"
            value={metrics.tasks.total}
            subtitle={`${metrics.tasks.completionRate}% completed`}
            icon={<TaskIcon />}
            color="info.main"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="OKRs"
            value={metrics.okrs.total}
            subtitle={`${metrics.okrs.avgProgress}% progress`}
            icon={<TrackChangesIcon />}
            color="success.main"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Team Members"
            value={metrics.team.total}
            icon={<GroupIcon />}
            color="secondary.main"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Task Status Breakdown */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Task Status
              </Typography>
              <Box sx={{ mt: 2 }}>
                {[
                  { label: 'To Do', value: metrics.tasks.todo, color: 'grey.500' },
                  { label: 'In Progress', value: metrics.tasks.inProgress, color: 'info.main' },
                  { label: 'In Review', value: metrics.tasks.inReview, color: 'warning.main' },
                  { label: 'Done', value: metrics.tasks.done, color: 'success.main' },
                ].map((item) => (
                  <Box key={item.label} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2">{item.label}</Typography>
                      <Typography variant="body2" fontWeight={500}>
                        {item.value}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={metrics.tasks.total > 0 ? (item.value / metrics.tasks.total) * 100 : 0}
                      sx={{
                        height: 8,
                        borderRadius: 1,
                        backgroundColor: 'grey.200',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: item.color,
                        },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Weekly Activity */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Weekly Activity
              </Typography>
              <Box sx={{ mt: 2 }}>
                {metrics.weeklyStats.map((stat) => (
                  <Box
                    key={stat.week}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 1.5,
                      borderBottom: 1,
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 0 },
                    }}
                  >
                    <Typography variant="body2">{stat.week}</Typography>
                    <Box sx={{ display: 'flex', gap: 3 }}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="body2" fontWeight={500} color="info.main">
                          {stat.created}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Created
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="body2" fontWeight={500} color="success.main">
                          {stat.completed}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Completed
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Project Status */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Project Status
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 3 }}>
                {[
                  { label: 'Planning', value: metrics.projects.planning, color: 'grey.500' },
                  { label: 'Active', value: metrics.projects.active, color: 'primary.main' },
                  { label: 'Completed', value: metrics.projects.completed, color: 'success.main' },
                ].map((item) => (
                  <Box key={item.label} sx={{ textAlign: 'center' }}>
                    <Box
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: `${item.color}15`,
                        mx: 'auto',
                        mb: 1,
                      }}
                    >
                      <Typography variant="h5" fontWeight={600} sx={{ color: item.color }}>
                        {item.value}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {item.label}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* OKR Progress */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                OKR Overview
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Average Progress</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {metrics.okrs.avgProgress}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={metrics.okrs.avgProgress}
                  sx={{ height: 12, borderRadius: 1, mb: 3 }}
                />

                <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight={600} color="primary">
                      {metrics.okrs.total}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Objectives
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight={600} color="secondary">
                      {metrics.okrs.keyResultsCount}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Key Results
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

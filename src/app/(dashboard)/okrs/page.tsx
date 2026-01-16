'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import OKRCard from '@/components/okr/OKRCard';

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

const getCurrentCycle = () => {
  const now = new Date();
  const quarter = Math.ceil((now.getMonth() + 1) / 3);
  return `Q${quarter}-${now.getFullYear()}`;
};

const getCycleOptions = () => {
  const now = new Date();
  const year = now.getFullYear();
  const options = [];

  // Add current year quarters
  for (let q = 1; q <= 4; q++) {
    options.push(`Q${q}-${year}`);
  }

  // Add next year quarters
  for (let q = 1; q <= 4; q++) {
    options.push(`Q${q}-${year + 1}`);
  }

  // Add previous year
  options.unshift(`${year - 1}`);
  options.push(`${year}`, `${year + 1}`);

  return options;
};

export default function OKRsPage() {
  const [okrs, setOkrs] = useState<OKR[]>([]);
  const [loading, setLoading] = useState(true);
  const [cycle, setCycle] = useState(getCurrentCycle());

  useEffect(() => {
    fetchOKRs();
  }, [cycle]);

  const fetchOKRs = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/okrs?cycle=${cycle}`);
      if (response.ok) {
        const data = await response.json();
        setOkrs(data);
      }
    } catch (error) {
      console.error('Error fetching OKRs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCycleChange = (event: SelectChangeEvent) => {
    setCycle(event.target.value);
  };

  // Calculate overall progress
  const overallProgress =
    okrs.length > 0
      ? Math.round(okrs.reduce((acc, okr) => acc + okr.progress, 0) / okrs.length)
      : 0;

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
        <Box>
          <Typography variant="h5" fontWeight={600}>
            OKRs
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track objectives and key results
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Cycle</InputLabel>
            <Select value={cycle} label="Cycle" onChange={handleCycleChange}>
              {getCycleOptions().map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button variant="contained" startIcon={<AddIcon />}>
            Create OKR
          </Button>
        </Box>
      </Box>

      {/* Progress Summary */}
      <Box
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 2,
          backgroundColor: 'primary.main',
          color: 'white',
        }}
      >
        <Typography variant="h6" gutterBottom>
          {cycle} Progress
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box>
            <Typography variant="h3" fontWeight={600}>
              {overallProgress}%
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Overall Progress
            </Typography>
          </Box>
          <Box>
            <Typography variant="h4" fontWeight={600}>
              {okrs.length}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Active OKRs
            </Typography>
          </Box>
          <Box>
            <Typography variant="h4" fontWeight={600}>
              {okrs.reduce((acc, okr) => acc + okr.keyResults.length, 0)}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Key Results
            </Typography>
          </Box>
        </Box>
      </Box>

      {okrs.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No OKRs for {cycle}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Create your first objective to get started
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />}>
            Create OKR
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {okrs.map((okr) => (
            <Grid key={okr.id} size={{ xs: 12, md: 6 }}>
              <OKRCard okr={okr} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

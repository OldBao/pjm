'use client';

import { Box, Typography, Avatar, Paper, Chip, Button, LinearProgress } from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import Link from 'next/link';
import { ChatMessage as ChatMessageType, MessageCard } from '@/types/chat';

interface ChatMessageProps {
  message: ChatMessageType;
  userImage?: string | null;
}

function RenderCard({ card }: { card: MessageCard }) {
  const getStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'done':
      case 'completed':
        return 'success';
      case 'in_progress':
      case 'in progress':
        return 'info';
      case 'todo':
        return 'default';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority?.toLowerCase()) {
      case 'urgent':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'default';
      default:
        return 'default';
    }
  };

  const getCardLink = () => {
    switch (card.type) {
      case 'task':
        return `/boards?task=${card.id}`;
      case 'project':
        return `/projects/${card.id}`;
      case 'okr':
        return `/okrs/${card.id}`;
      case 'team-member':
        return `/team/${card.id}`;
      default:
        return '#';
    }
  };

  return (
    <Paper
      component={Link}
      href={getCardLink()}
      sx={{
        p: 2,
        mb: 1,
        textDecoration: 'none',
        display: 'block',
        '&:hover': {
          backgroundColor: 'action.hover',
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
        <Typography variant="subtitle2" fontWeight={600}>
          {card.title}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {card.status && (
            <Chip
              label={card.status}
              size="small"
              color={getStatusColor(card.status)}
            />
          )}
          {card.priority && (
            <Chip
              label={card.priority}
              size="small"
              color={getPriorityColor(card.priority)}
              variant="outlined"
            />
          )}
        </Box>
      </Box>
      {card.subtitle && (
        <Typography variant="body2" color="text.secondary">
          {card.subtitle}
        </Typography>
      )}
      {card.progress !== undefined && (
        <Box sx={{ mt: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Progress
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {card.progress}%
            </Typography>
          </Box>
          <LinearProgress variant="determinate" value={card.progress} />
        </Box>
      )}
    </Paper>
  );
}

export default function ChatMessage({ message, userImage }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        mb: 3,
        flexDirection: isUser ? 'row-reverse' : 'row',
      }}
    >
      <Avatar
        sx={{
          bgcolor: isUser ? 'primary.main' : 'secondary.main',
          width: 36,
          height: 36,
        }}
        src={isUser && userImage ? userImage : undefined}
      >
        {isUser ? <PersonIcon /> : <SmartToyIcon />}
      </Avatar>

      <Box sx={{ maxWidth: '80%', minWidth: 0 }}>
        <Paper
          sx={{
            p: 2,
            backgroundColor: isUser ? 'primary.main' : 'background.paper',
            color: isUser ? 'primary.contrastText' : 'text.primary',
          }}
        >
          <Typography
            variant="body1"
            sx={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {message.content}
          </Typography>
        </Paper>

        {message.metadata?.cards && message.metadata.cards.length > 0 && (
          <Box sx={{ mt: 2 }}>
            {message.metadata.cards.map((card, index) => (
              <RenderCard key={card.id || index} card={card} />
            ))}
          </Box>
        )}

        {message.metadata?.links && message.metadata.links.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
            {message.metadata.links.map((link, index) => (
              <Button
                key={index}
                component={Link}
                href={link.href}
                variant="outlined"
                size="small"
              >
                {link.label}
              </Button>
            ))}
          </Box>
        )}

        {message.metadata?.actions && message.metadata.actions.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
            {message.metadata.actions.map((action, index) => (
              <Button
                key={index}
                variant={action.variant === 'primary' ? 'contained' : action.variant === 'text' ? 'text' : 'outlined'}
                size="small"
              >
                {action.label}
              </Button>
            ))}
          </Box>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          {new Date(message.createdAt).toLocaleTimeString()}
        </Typography>
      </Box>
    </Box>
  );
}

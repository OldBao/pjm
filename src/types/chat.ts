export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: MessageMetadata;
  createdAt: Date;
}

export interface MessageMetadata {
  links?: MessageLink[];
  cards?: MessageCard[];
  actions?: MessageAction[];
}

export interface MessageLink {
  label: string;
  href: string;
  icon?: string;
}

export interface MessageCard {
  type: 'task' | 'project' | 'okr' | 'team-member';
  id: string;
  title: string;
  subtitle?: string;
  status?: string;
  priority?: string;
  progress?: number;
}

export interface MessageAction {
  label: string;
  action: string;
  variant?: 'primary' | 'secondary' | 'text';
}

export interface ChatSession {
  id: string;
  title?: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface QuickAction {
  label: string;
  prompt: string;
  icon?: string;
}

export const QUICK_ACTIONS: QuickAction[] = [
  { label: 'Create Task', prompt: 'Create a new task:', icon: 'add_task' },
  { label: 'View Projects', prompt: 'Show me all my projects', icon: 'folder' },
  { label: 'Team Status', prompt: 'What is my team working on?', icon: 'group' },
  { label: 'My Tasks', prompt: 'What are my pending tasks?', icon: 'checklist' },
  { label: 'Create OKR', prompt: 'Help me create an OKR for:', icon: 'target' },
  { label: 'Weekly Summary', prompt: 'Give me a weekly summary', icon: 'summarize' },
];

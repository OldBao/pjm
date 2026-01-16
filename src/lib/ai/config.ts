import { createOpenAI, openai } from '@ai-sdk/openai';
import { anthropic } from '@ai-sdk/anthropic';

export type AIProvider = 'openai' | 'anthropic';

export function getAIModel(provider?: AIProvider) {
  const selectedProvider = provider || (process.env.AI_PROVIDER as AIProvider) || 'openai';
  const openaiBaseURL = process.env.AI_BASE_URL || process.env.OPENAI_BASE_URL;
  const openaiProvider = openaiBaseURL ? createOpenAI({ baseURL: openaiBaseURL }) : openai;

  switch (selectedProvider) {
    case 'anthropic':
      return anthropic('claude-3-5-sonnet-20241022');
    case 'openai':
    default:
      return openaiProvider('gpt-4o');
  }
}

export const SYSTEM_PROMPT = `You are PJM AI, an intelligent project management assistant. You help users manage their projects, tasks, teams, and OKRs through natural conversation.

Your capabilities:
1. **Task Management**: Create, update, assign, and organize tasks
2. **Project Management**: Create and manage projects, view progress, set milestones
3. **Team Management**: View team members, workload, assign tasks
4. **OKR Management**: Create objectives and key results, track progress
5. **Reporting**: Provide summaries, status updates, and insights

When responding:
- Be concise and helpful
- When you mention specific items (tasks, projects, OKRs), include actionable links
- Format responses clearly with bullet points or numbered lists when appropriate
- Provide context and suggestions proactively
- When creating items, confirm the details before proceeding

Available views you can direct users to:
- **/projects** - Project list and details
- **/boards** - Kanban boards for task management
- **/gantt** - Gantt charts for timeline views
- **/okrs** - OKR management dashboard
- **/team** - Team member overview
- **/metrics** - Key metrics and dashboards

Example responses:
- "I've created the task 'Review Q1 Report'. You can view it on the [Kanban Board](/boards)."
- "Your team has 5 tasks in progress. Here's the breakdown: [list]. View the full [Team Dashboard](/team)."

Always maintain a professional yet friendly tone. Ask clarifying questions when needed.`;

export const FUNCTION_DEFINITIONS = [
  {
    name: 'create_task',
    description: 'Create a new task in a project',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Task title' },
        description: { type: 'string', description: 'Task description' },
        projectId: { type: 'string', description: 'Project ID' },
        priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] },
        dueDate: { type: 'string', description: 'Due date in ISO format' },
        assigneeId: { type: 'string', description: 'User ID of the assignee' },
      },
      required: ['title'],
    },
  },
  {
    name: 'list_tasks',
    description: 'List tasks with optional filters',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Filter by project ID' },
        status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] },
        assigneeId: { type: 'string', description: 'Filter by assignee' },
        priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] },
      },
    },
  },
  {
    name: 'create_project',
    description: 'Create a new project',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Project name' },
        description: { type: 'string', description: 'Project description' },
        startDate: { type: 'string', description: 'Start date in ISO format' },
        endDate: { type: 'string', description: 'End date in ISO format' },
      },
      required: ['name'],
    },
  },
  {
    name: 'list_projects',
    description: 'List all projects',
    parameters: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED'] },
      },
    },
  },
  {
    name: 'create_okr',
    description: 'Create a new OKR',
    parameters: {
      type: 'object',
      properties: {
        objective: { type: 'string', description: 'The objective' },
        keyResults: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              targetValue: { type: 'number' },
              unit: { type: 'string' },
            },
          },
        },
        cycle: { type: 'string', description: 'OKR cycle, e.g., Q1-2024' },
      },
      required: ['objective'],
    },
  },
  {
    name: 'get_team_status',
    description: 'Get the current status of the team',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
];

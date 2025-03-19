export interface Automation {
    id: string;
    name: string;
    last_executed: string | null;
    last_modified: string;
    run_status: 'scheduled' | 'error' | 'inactive';
    created_by: {
      name: string;
      avatar?: string;
    };
    is_active: boolean;
  }

export interface NodeOption {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  config?: Record<string, any>;
}

export interface NodeType {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  options?: NodeOption[];
}

export interface NodeCategory {
  id: string;
  name: string;
  types: NodeType[];
}

export const nodes: NodeCategory[] = [
  {
    id: 'trigger',
    name: 'Trigger Nodes',
    types: [
      {
        id: 'schedule',
        name: 'Schedule',
        icon: 'clock',
        description: 'Trigger automation on a schedule'
      }
    ]
  },
  {
    id: 'action',
    name: 'Action Nodes',
    types: [
      {
        id: 'agent',
        name: 'Agent',
        icon: 'agent',
        description: 'Use AI agent for processing'
      },
      {
        id: 'user_input',
        name: 'User Input',
        icon: 'user',
        description: 'Get input from users'
      },
      {
        id: 'data_source',
        name: 'Data Source',
        icon: 'database',
        description: 'Connect to external data sources',
        options: [
          {
            id: 'google_drive',
            name: 'Google Drive',
            icon: 'google-drive',
            description: 'Connect to Google Drive'
          }
        ]
      },
      {
        id: 'notification',
        name: 'Notification',
        icon: 'bell',
        description: 'Send notifications',
        options: [
          {
            id: 'email_loader',
            name: 'Email Loader',
            icon: 'mail',
            description: 'Send email notifications'
          }
        ]
      },
      {
        id: 'loop',
        name: 'Loop',
        icon: 'repeat',
        description: 'Create loop iterations'
      },
      {
        id: 'knowledge_base',
        name: 'Knowledge Base',
        icon: 'database',
        description: 'Access knowledge base'
      },
      {
        id: 'prompt_generator',
        name: 'Prompt Generator',
        icon: 'message-square',
        description: 'Generate AI prompts'
      },
      {
        id: 'router',
        name: 'Router',
        icon: 'git-branch',
        description: 'Route automation flow',
        options: [
          {
            id: 'ai_router',
            name: 'AI Router',
            icon: 'cpu',
            description: 'Route using AI logic'
          },
          {
            id: 'conditional_router',
            name: 'Conditional Router',
            icon: 'git-merge',
            description: 'Route based on conditions'
          }
        ]
      }
    ]
  }
];
  
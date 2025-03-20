import SmallAgentSvg from '../../../public/images/smallAgentSvg';
import { ComponentType } from 'react';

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

export interface NodeType {
  id: string;
  name: string;
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
  options?: NodeOption[];
}

export interface NodeCategory {
  id: string;
  name: string;
  types: NodeType[];
}

interface PropertyDefinition {
  id: string;
  label: string;
  type: 'text' | 'int' | 'boolean';
  regex_validation?: string;
  is_required: boolean;
  tooltip?: string;
  default_value?: any;
}

interface IODefinition {
  id: string;
  label: string;
  support_data_types?: string[];
  data_types?: string[];
  is_required: boolean;
  tooltip?: string;
}

interface IconSet {
  light: string;
  dark: string;
}

interface NodeIcons {
  [key: string]: IconSet;
}

export const nodeIcons: NodeIcons = {
  // Trigger Nodes
  schedule: {
    light: '/images/automation/schedule.svg',
    dark: '/images/automation/schedule.svg'
  },

  // Action Nodes
  agent: {
    light: '/images/automation/agent.svg',
    dark: '/images/automation/agent.svg'
  },
  user_input: {
    light: '/images/automation/userInput.svg',
    dark: '/images/automation/userInput.svg'
  },

  // Data Source Group and Options
  data_source: {
    light: '/images/automation/dataSource.svg',
    dark: '/images/automation/dataSource.svg'
  },
  google_drive: {
    light: '/images/automation/googleDrive.svg',
    dark: '/images/automation/googleDrive.svg'
  },

  // Notification Group and Options
  notification: {
    light: '/images/automation/notification.svg',
    dark: '/images/automation/notification.svg'
  },
  email_loader: {
    light: '/images/automation/emailLoader.svg',
    dark: '/images/automation/emailLoader.svg'
  },

  // Other Action Nodes
  loop: {
    light: '/images/automation/loop.svg',
    dark: '/images/automation/loop.svg'
  },
  knowledge_base: {
    light: '/images/automation/knowledgeBase.svg',
    dark: '/images/automation/knowledgeBase.svg'
  },
  prompt_generator: {
    light: '/images/automation/promptGenerator.svg',
    dark: '/images/automation/promptGenerator.svg'
  },

  // Router Group and Options
  router: {
    light: '/images/automation/router.svg',
    dark: '/images/automation/router.svg'
  },
  ai_router: {
    light: '/images/automation/aiRouter.svg',
    dark: '/images/automation/aiRouter.svg'
  },
  conditional_router: {
    light: '/images/automation/conditionalRouter.svg',
    dark: '/images/automation/conditionalRouter.svg'
  }
};

interface NodeOption {
  component_type: string;
  component_label: string;
  component_tool_tip: string;
  predefined_properties: PropertyDefinition[];
  inputs: IODefinition[];
  outputs: IODefinition[];
  icon?: ComponentType<{ className?: string }>;
}

export interface NodeDefinition {
  component_family: string;
  component_type: string;
  component_label: string;
  component_group: string;
  component_tool_tip: string;
  component_name: {
    type: 'text';
    regex_validation?: string;
    is_required: boolean;
    tooltip?: string;
  };
  predefined_properties: PropertyDefinition[];
  inputs: IODefinition[];
  outputs: IODefinition[];
  icon?: ComponentType<{ className?: string }>;
  options?: any[];
}

export const nodes: {
  trigger_nodes: NodeDefinition[];
  action_nodes: NodeDefinition[];
} = {
  trigger_nodes: [
    {
      component_family: 'trigger',
      component_type: 'schedule',
      component_label: 'Schedule',
      component_group: 'Triggers',
      component_tool_tip: 'Trigger automation on a schedule',
      component_name: {
        type: 'text',
        is_required: true,
        tooltip: 'Enter schedule name'
      },
      predefined_properties: [
        {
          id: 'cron',
          label: 'Cron Expression',
          type: 'text',
          is_required: true,
          tooltip: 'Cron expression for scheduling'
        }
      ],
      inputs: [],
      outputs: [
        {
          id: 'trigger',
          label: 'Trigger',
          data_types: ['Trigger'],
          is_required: true,
          tooltip: 'Trigger output'
        }
      ]
    }
  ],
  action_nodes: [
    {
      component_family: 'action',
      component_type: 'agent',
      component_label: 'Agent',
      component_group: 'AI-Agent',
      component_tool_tip: 'An AI agent that takes input, uses stored knowledge, and gives responses',
      component_name: {
        type: 'text',
        regex_validation: '^[a-zA-Z0-9]{32}$',
        is_required: true,
        tooltip: 'Enter your Name for component'
      },
      predefined_properties: [
        {
          id: 'description',
          label: 'Description',
          type: 'text',
          regex_validation: '^[a-zA-Z0-9]{32}$',
          is_required: false,
          tooltip: ''
        },
        {
          id: 'agent_instruction',
          label: 'Instruction',
          type: 'text',
          regex_validation: '^[a-zA-Z0-9]{32}$',
          is_required: false,
          tooltip: 'Provide specific instructions for the agent'
        },
        {
          id: 'recursion_limit',
          label: 'Recursion Limit',
          type: 'int',
          default_value: 25,
          is_required: true,
          tooltip: 'Set the recursion limit'
        }
      ],
      inputs: [
        {
          id: 'message',
          label: 'Message',
          support_data_types: ['Message', 'Documents', 'Lists', 'Text', 'Trigger'],
          is_required: true,
          tooltip: 'A message for the agent'
        },
        {
          id: 'knowledge_base',
          label: 'Knowledge Base',
          support_data_types: ['Documents', 'Chunks', 'Data-Frame'],
          is_required: true,
          tooltip: 'Knowledge base input for the agent'
        }
      ],
      outputs: [
        {
          id: 'exception',
          label: 'Exception Message',
          data_types: ['Message'],
          is_required: false,
          tooltip: 'An exception message if an error occurs'
        },
        {
          id: 'agent_output',
          label: 'Output',
          data_types: ['Message'],
          is_required: true,
          tooltip: 'The agent\'s response message'
        }
      ],
      icon: SmallAgentSvg
    },
    {
      component_family: 'action',
      component_type: 'user_input',
      component_label: 'User Input',
      component_group: 'Input',
      component_tool_tip: 'Collect input from users during automation',
      component_name: {
        type: 'text',
        is_required: true,
        tooltip: 'Enter input component name'
      },
      predefined_properties: [
        {
          id: 'input_type',
          label: 'Input Type',
          type: 'text',
          is_required: true,
          tooltip: 'Type of input to collect'
        }
      ],
      inputs: [
        {
          id: 'prompt',
          label: 'Prompt',
          support_data_types: ['Text'],
          is_required: true,
          tooltip: 'Question or prompt for the user'
        }
      ],
      outputs: [
        {
          id: 'user_response',
          label: 'User Response',
          data_types: ['Text'],
          is_required: true,
          tooltip: 'User provided input'
        }
      ]
    },
    {
      component_family: 'action',
      component_type: 'data_source',
      component_label: 'Data Source',
      component_group: 'Data',
      component_tool_tip: 'Connect to external data sources',
      component_name: {
        type: 'text',
        is_required: true,
        tooltip: 'Enter data source name'
      },
      predefined_properties: [],
      inputs: [],
      outputs: [],
      options: [
        {
          component_family: 'action',
          component_type: 'google_drive',
          component_label: 'Google Drive',
          component_tool_tip: 'Connect to Google Drive',
          predefined_properties: [
            {
              id: 'folder_id',
              label: 'Folder ID',
              type: 'text',
              is_required: true,
              tooltip: 'Google Drive folder ID'
            }
          ],
          inputs: [
            {
              id: 'query',
              label: 'Search Query',
              support_data_types: ['Text'],
              is_required: false,
              tooltip: 'Search query for files'
            }
          ],
          outputs: [
            {
              id: 'files',
              label: 'Files',
              data_types: ['Documents'],
              is_required: true,
              tooltip: 'Retrieved files'
            }
          ]
        }
      ]
    },
    {
      component_family: 'action',
      component_type: 'notification',
      component_label: 'Notification',
      component_group: 'Communication',
      component_tool_tip: 'Send notifications',
      component_name: {
        type: 'text',
        is_required: true,
        tooltip: 'Enter notification name'
      },
      predefined_properties: [],
      inputs: [],
      outputs: [
        {
          id: 'status',
          label: 'Send Status',
          data_types: ['Text'],
          is_required: true,
          tooltip: 'Email send status'
        }
      ],
      options: [
        {
          component_family: 'action',
          component_type: 'email_loader',
          component_label: 'Email Loader',
          component_tool_tip: 'Send email notifications',
          predefined_properties: [
            {
              id: 'recipients',
              label: 'Recipients',
              type: 'text',
              is_required: true,
              tooltip: 'Email recipients'
            }
          ],
          inputs: [
            {
              id: 'content',
              label: 'Email Content',
              support_data_types: ['Text', 'Message'],
              is_required: true,
              tooltip: 'Content of the email'
            }
          ],
          outputs: [
            {
              id: 'status',
              label: 'Send Status',
              data_types: ['Text'],
              is_required: true,
              tooltip: 'Email send status'
            }
          ]
        }
      ]
    },
    {
      component_family: 'action',
      component_type: 'loop',
      component_label: 'Loop',
      component_group: 'Flow Control',
      component_tool_tip: 'Create loop iterations',
      component_name: {
        type: 'text',
        is_required: true,
        tooltip: 'Enter loop name'
      },
      predefined_properties: [
        {
          id: 'iterations',
          label: 'Iterations',
          type: 'int',
          is_required: true,
          tooltip: 'Number of iterations'
        }
      ],
      inputs: [
        {
          id: 'input',
          label: 'Input',
          support_data_types: ['Any'],
          is_required: true,
          tooltip: 'Input to process'
        }
      ],
      outputs: [
        {
          id: 'output',
          label: 'Output',
          data_types: ['Any'],
          is_required: true,
          tooltip: 'Processed output'
        }
      ]
    },
    {
      component_family: 'action',
      component_type: 'knowledge_base',
      component_label: 'Knowledge Base',
      component_group: 'Data',
      component_tool_tip: 'Access knowledge base',
      component_name: {
        type: 'text',
        is_required: true,
        tooltip: 'Enter knowledge base name'
      },
      predefined_properties: [
        {
          id: 'kb_id',
          label: 'Knowledge Base ID',
          type: 'text',
          is_required: true,
          tooltip: 'ID of the knowledge base'
        }
      ],
      inputs: [
        {
          id: 'query',
          label: 'Query',
          support_data_types: ['Text'],
          is_required: true,
          tooltip: 'Search query'
        }
      ],
      outputs: [
        {
          id: 'results',
          label: 'Results',
          data_types: ['Documents'],
          is_required: true,
          tooltip: 'Search results'
        }
      ]
    },
    {
      component_family: 'action',
      component_type: 'prompt_generator',
      component_label: 'Prompt Generator',
      component_group: 'AI',
      component_tool_tip: 'Generate AI prompts',
      component_name: {
        type: 'text',
        is_required: true,
        tooltip: 'Enter prompt generator name'
      },
      predefined_properties: [
        {
          id: 'template',
          label: 'Template',
          type: 'text',
          is_required: true,
          tooltip: 'Prompt template'
        }
      ],
      inputs: [
        {
          id: 'variables',
          label: 'Variables',
          support_data_types: ['Any'],
          is_required: false,
          tooltip: 'Template variables'
        }
      ],
      outputs: [
        {
          id: 'prompt',
          label: 'Generated Prompt',
          data_types: ['Text'],
          is_required: true,
          tooltip: 'Final prompt'
        }
      ]
    },
    {
      component_family: 'action',
      component_type: 'router',
      component_label: 'Router',
      component_group: 'Flow Control',
      component_tool_tip: 'Route automation flow',
      component_name: {
        type: 'text',
        is_required: true,
        tooltip: 'Enter router name'
      },
      predefined_properties: [],
      inputs: [],
      outputs: [],
      options: [
        {
          component_family: 'action',
          component_type: 'ai_router',
          component_label: 'AI Router',
          component_tool_tip: 'Route using AI logic',
          predefined_properties: [
            {
              id: 'model',
              label: 'AI Model',
              type: 'text',
              is_required: true,
              tooltip: 'AI model to use'
            }
          ],
          inputs: [
            {
              id: 'input',
              label: 'Input',
              support_data_types: ['Any'],
              is_required: true,
              tooltip: 'Input to route'
            }
          ],
          outputs: [
            {
              id: 'route',
              label: 'Route',
              data_types: ['Text'],
              is_required: true,
              tooltip: 'Selected route'
            }
          ]
        },
        {
          component_family: 'action',
          component_type: 'conditional_router',
          component_label: 'Conditional Router',
          component_tool_tip: 'Route based on conditions',
          predefined_properties: [
            {
              id: 'conditions',
              label: 'Conditions',
              type: 'text',
              is_required: true,
              tooltip: 'Routing conditions'
            }
          ],
          inputs: [
            {
              id: 'input',
              label: 'Input',
              support_data_types: ['Any'],
              is_required: true,
              tooltip: 'Input to evaluate'
            }
          ],
          outputs: [
            {
              id: 'route',
              label: 'Route',
              data_types: ['Text'],
              is_required: true,
              tooltip: 'Selected route'
            }
          ]
        }
      ]
    }
  ]
};
  
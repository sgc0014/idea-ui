import { NODE_FAMILIES } from "@/utilities/constants";
import SmallAgentSvg from "../../../public/images/smallAgentSvg";
import { ComponentType } from "react";

export interface Automation {
  id: string;
  name: string;
  last_executed: string | null;
  last_modified: string;
  run_status: "scheduled" | "error" | "inactive";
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

export interface ComponentProperty {
  id: string;
  label: string;
  type: string;
  regex_validation?: string;
  is_required: boolean;
  tooltip?: string;
  default_value?: any;
  options?: { value: string; label: string }[];
  api_endpoint?: string;
  api_json_path_for_label?: string;
  api_json_path_for_value?: string;
}

export interface IODefinition {
  id: string;
  label: string;
  support_data_types?: string[];
  data_type?: string;
  is_required: boolean;
  tooltip: string;
}

export interface NodeGroup {
  group_name: string;
  component_family: string;
  group_icon_light?: string;
  group_icon_dark?: string;
  components: Component[];
}

export interface Component {
  component_id: string;
  component_type: string;
  component_icon_light?: string;
  component_icon_dark?: string;
  component_tool_tip: string;
  component_name: ComponentProperty;
  predefined_properties: ComponentProperty[];
  inputs: IODefinition[];
  outputs: IODefinition[];
}

interface NodeOption {
  component_type: string;
  component_label: string;
  component_tool_tip: string;
  predefined_properties: ComponentProperty[];
  inputs: IODefinition[];
  outputs: IODefinition[];
  icon?: ComponentType<{ className?: string }>;
}

export const nodes: NodeGroup[] = [
  {
    group_name: "Schedule",
    component_family: "Trigger Nodes",
    components: [
      {
        component_id: "schedule_trigger",
        component_type: "Schedule",
        component_icon_light: "/images/automation/schedule.svg",
        component_icon_dark: "/images/automation/schedule.svg",
        component_tool_tip: "Trigger automation on a schedule",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          is_required: true,
          tooltip: "Enter schedule name",
          default_value: "Schedule",
        },
        predefined_properties: [
          {
            id: "cron",
            label: "Cron Expression",
            type: "text",
            is_required: true,
            tooltip: "Cron expression for scheduling",
          },
        ],
        inputs: [],
        outputs: [
          {
            id: "trigger",
            label: "Trigger",
            data_type: "Trigger",
            tooltip: "Trigger output",
            is_required: true,
          },
        ],
      },
    ],
  },
  {
    group_name: "Agent",
    component_family: "Action Nodes",
    components: [
      {
        component_id: "agent_action",
        component_type: "Agent",
        component_icon_light: "/images/automation/agent.svg",
        component_icon_dark: "/images/automation/agent.svg",
        component_tool_tip:
          "An AI agent that takes input, uses stored knowledge, and gives responses",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          regex_validation: "^[a-zA-Z0-9]{32}$",
          is_required: true,
          tooltip: "Enter your Name for component",
          default_value: "Agent",
        },
        predefined_properties: [
          {
            id: "agent",
            label: "Agent",
            type: "api-dropdown",
            api_endpoint: "/v1/agents",
            api_json_path_for_label: "$.data.name",
            api_json_path_for_value: "$.data.id",
            is_required: true,
            tooltip: "select the agent from the list",
          },
          {
            id: "description",
            label: "Description",
            type: "text",
            regex_validation: "^[a-zA-Z0-9]{32}$",
            is_required: false,
            tooltip: "description note for the agent",
          },
          {
            id: "agent_instruction",
            label: "Instruction",
            type: "text",
            regex_validation: "^[a-zA-Z0-9]{32}$",
            is_required: true,
            tooltip: "Provide specific instructions for the agent",
          },
          {
            id: "recursion_limit",
            label: "Recursion Limit",
            type: "number",
            default_value: 3,
            is_required: true,
            tooltip: "Set the recursion limit",
          },
        ],
        inputs: [
          {
            id: "message",
            label: "Message",
            support_data_types: ["Message", "Text"],
            is_required: true,
            tooltip: "A message for the agent",
          },
          {
            id: "attachment",
            label: "Attachment",
            support_data_types: ["Documents"],
            is_required: false,
            tooltip: "Attachment input for the agent",
          },
          {
            id: "trigger",
            label: "Trigger",
            support_data_types: ["Trigger"],
            is_required: false,
            tooltip: "Trigger input for the agent",
          },
        ],
        outputs: [
          {
            id: "agent_output",
            label: "Output",
            data_type: "Message",
            is_required: true,
            tooltip: "The agent's response message",
          },
        ],
      },
    ],
  },
  {
    group_name: "Input",
    component_family: "Action Nodes",
    components: [
      {
        component_id: "input_action",
        component_type: "Input",
        component_icon_light: "/images/automation/userInput.svg",
        component_icon_dark: "/images/automation/userInput.svg",
        component_tool_tip: "Collect input from users during automation",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          is_required: true,
          tooltip: "Enter input component name",
          default_value: "User Input",
        },
        predefined_properties: [
          {
            id: "input_type",
            label: "Input Type",
            type: "text",
            is_required: true,
            tooltip: "Type of input to collect",
          },
        ],
        inputs: [
          {
            id: "prompt",
            label: "Prompt",
            support_data_types: ["Text"],
            is_required: true,
            tooltip: "Question or prompt for the user",
          },
        ],
        outputs: [
          {
            id: "user_response",
            label: "User Response",
            data_type: "Text",
            is_required: true,
            tooltip: "User provided input",
          },
        ],
      },
    ],
  },
  {
    group_name: "Data Source",
    component_family: "Action Nodes",
    group_icon_light: "/images/automation/dataSource.svg",
    group_icon_dark: "/images/automation/dataSource.svg",
    components: [
      {
        component_id: "data_source_action",
        component_type: "Google Drive",
        component_icon_light: "/images/automation/googleDrive.svg",
        component_icon_dark: "/images/automation/googleDrive.svg",
        component_tool_tip: "Connect to Google Drive",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          is_required: true,
          tooltip: "Enter data source name",
          default_value: "Google Drive",
        },
        predefined_properties: [
          {
            id: "folder_id",
            label: "Folder ID",
            type: "text",
            is_required: true,
            tooltip: "Google Drive folder ID",
          },
        ],
        inputs: [
          {
            id: "query",
            label: "Search Query",
            support_data_types: ["Text"],
            is_required: false,
            tooltip: "Search query for files",
          },
        ],
        outputs: [
          {
            id: "files",
            label: "Files",
            data_type: "Documents",
            tooltip: "Retrieved files",
            is_required: true,
          },
        ],
      },
    ],
  },
  {
    group_name: "Notification",
    component_family: "Action Nodes",
    group_icon_light: "/images/automation/notification.svg",
    group_icon_dark: "/images/automation/notification.svg",
    components: [
      {
        component_id: "notification_action",
        component_type: "Email Loader",
        component_icon_light: "/images/automation/emailLoader.svg",
        component_icon_dark: "/images/automation/emailLoader.svg",
        component_tool_tip: "Send email notifications",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          is_required: true,
          tooltip: "Enter notification name",
          default_value: "Email Notification",
        },
        predefined_properties: [
          {
            id: "recipients",
            label: "Recipients",
            type: "text",
            is_required: true,
            tooltip: "Email recipients",
          },
        ],
        inputs: [
          {
            id: "content",
            label: "Email Content",
            support_data_types: ["Text", "Message"],
            is_required: true,
            tooltip: "Content of the email",
          },
        ],
        outputs: [
          {
            id: "status",
            label: "Send Status",
            data_type: "Text",
            is_required: true,
            tooltip: "Email send status",
          },
        ],
      },
    ],
  },
  {
    group_name: "Loop",
    component_family: "Action Nodes",
    components: [
      {
        component_id: "loop_action",
        component_type: "Loop",
        component_icon_light: "/images/automation/loop.svg",
        component_icon_dark: "/images/automation/loop.svg",
        component_tool_tip: "Create loop iterations",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          is_required: true,
          tooltip: "Enter loop name",
          default_value: "Loop",
        },
        predefined_properties: [
          {
            id: "iterations",
            label: "Iterations",
            type: "number",
            is_required: true,
            tooltip: "Number of iterations",
          },
        ],
        inputs: [
          {
            id: "input",
            label: "Input",
            support_data_types: ["Any"],
            is_required: true,
            tooltip: "Input to process",
          },
        ],
        outputs: [
          {
            id: "output",
            label: "Output",
            data_type: "Any",
            is_required: true,
            tooltip: "Processed output",
          },
        ],
      },
    ],
  },
  {
    group_name: "Knowledge Base",
    component_family: "Action Nodes",
    components: [
      {
        component_id: "knowledge_base_action",
        component_type: "Knowledge Base",
        component_icon_light: "/images/automation/knowledgeBase.svg",
        component_icon_dark: "/images/automation/knowledgeBase.svg",
        component_tool_tip: "Access knowledge base",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          is_required: true,
          tooltip: "Enter knowledge base name",
          default_value: "Knowledge Base",
        },
        predefined_properties: [
          {
            id: "kb_id",
            label: "Knowledge Base ID",
            type: "text",
            is_required: true,
            tooltip: "ID of the knowledge base",
          },
        ],
        inputs: [
          {
            id: "query",
            label: "Query",
            support_data_types: ["Text"],
            is_required: true,
            tooltip: "Search query",
          },
        ],
        outputs: [
          {
            id: "results",
            label: "Results",
            data_type: "Documents",
            is_required: true,
            tooltip: "Search results",
          },
        ],
      },
    ],
  },
  {
    group_name: "Prompt Generator",
    component_family: "Action Nodes",
    components: [
      {
        component_id: "prompt_generator_action",
        component_type: "Prompt Generator",
        component_icon_light: "/images/automation/promptGenerator.svg",
        component_icon_dark: "/images/automation/promptGenerator.svg",
        component_tool_tip: "Generate AI prompts",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          is_required: true,
          tooltip: "Enter prompt generator name",
          default_value: "Prompt Generator",
        },
        predefined_properties: [
          {
            id: "template",
            label: "Template",
            type: "text",
            is_required: true,
            tooltip: "Prompt template",
          },
        ],
        inputs: [
          {
            id: "variables",
            label: "Variables",
            support_data_types: ["Any"],
            is_required: false,
            tooltip: "Template variables",
          },
        ],
        outputs: [
          {
            id: "prompt",
            label: "Generated Prompt",
            data_type: "Text",
            is_required: true,
            tooltip: "Final prompt",
          },
        ],
      },
    ],
  },
  {
    group_name: "Router",
    component_family: "Action Nodes",
    group_icon_light: "/images/automation/router.svg",
    group_icon_dark: "/images/automation/router.svg",
    components: [
      {
        component_id: "ai_router_action",
        component_type: "AI Router",
        component_icon_light: "/images/automation/aiRouter.svg",
        component_icon_dark: "/images/automation/aiRouter.svg",
        component_tool_tip: "Route using AI logic",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          is_required: true,
          tooltip: "Enter router name",
          default_value: "AI Router",
        },
        predefined_properties: [
          {
            id: "model",
            label: "AI Model",
            type: "text",
            is_required: true,
            tooltip: "AI model to use",
          },
        ],
        inputs: [
          {
            id: "input",
            label: "Input",
            support_data_types: ["Any"],
            is_required: true,
            tooltip: "Input to route",
          },
        ],
        outputs: [
          {
            id: "route",
            label: "Route",
            data_type: "Text",
            tooltip: "Selected route",
            is_required: true,
          },
        ],
      },
      {
        component_id: "conditional_router_action",
        component_type: "Conditional Router",
        component_icon_light: "/images/automation/conditionalRouter.svg",
        component_icon_dark: "/images/automation/conditionalRouter.svg",
        component_tool_tip: "Route based on conditions",
        component_name: {
          id: "component_name",
          label: "Component Name",
          type: "text",
          is_required: true,
          tooltip: "Enter router name",
          default_value: "Conditional Router",
        },
        predefined_properties: [
          {
            id: "conditions",
            label: "Conditions",
            type: "text",
            is_required: true,
            tooltip: "Routing conditions",
          },
        ],
        inputs: [
          {
            id: "input",
            label: "Input",
            support_data_types: ["Any"],
            is_required: true,
            tooltip: "Input to evaluate",
          },
        ],
        outputs: [
          {
            id: "route",
            label: "Route",
            data_type: "Text",
            tooltip: "Selected route",
            is_required: true,
          },
        ],
      },
    ],
  },
];

export const INITIAL_TRIGGER_NODE_DATA = {
  component_id: "initial_trigger",
  component_type: "Trigger",
  component_family: NODE_FAMILIES.TRIGGER,
  component_name: {
    default_value: "Add Trigger",
  },
  isHandler: true,
  inputs: [],
  outputs: [
    {
      id: "trigger",
      label: "Trigger",
      data_type: "Trigger",
      tooltip: "Trigger output",
      is_required: true,
    },
  ],
} as const;

export const INITIAL_ACTION_NODE_DATA = {
  component_id: "action-handler-node-1",
  component_type: "Action",
  component_family: NODE_FAMILIES.ACTION,
  component_name: {
    default_value: "Add Action",
  },
  isHandler: true,
  inputs: [],
  outputs: [],
} as const;

const EDGE_COLOR = "hsl(var(--gray-400))";

export const createEdgeData = (sourceId: string, targetId: string) => ({
  id: `e-${Math.random()}`,
  source: sourceId,
  target: targetId,
  type: "plus",
  animated: false,
  style: {
    strokeWidth: 6,
    stroke: EDGE_COLOR,
  },
});

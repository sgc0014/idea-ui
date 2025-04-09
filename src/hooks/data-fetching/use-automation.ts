import { NODE_FAMILIES } from "@/utilities/constants";
import SmallAgentSvg from "../../../public/images/smallAgentSvg";
import { ComponentType } from "react";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/http-client";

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
  options?: any;
  api_endpoint?: string;
  api_json_path_for_label?: string;
  api_json_path_for_value?: string;
  auto_generated?: boolean;
  extendable_component_properties?: any[];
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
  component_id: any;
  component_type: string;
  component_icon_light?: string;
  component_icon_dark?: string;
  component_tool_tip: string;
  component_description?: string;
  component_name: ComponentProperty;
  predefined_properties: ComponentProperty[];
  inputs?: any[];
  outputs?: any[];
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

// export const nodes: NodeGroup[] = [
//   {
//     group_name: "Agent",
//     group_icon_light: "/images/automation/agent.svg",
//     group_icon_dark: "/images/automation/agent.svg",
//     component_family: "Action Nodes",
//     components: [
//       {
//         component_icon_light: "/images/automation/agent.svg",
//         component_icon_dark: "/images/automation/agent.svg",
//         component_type: "Agent",
//         component_tool_tip:
//           "An AI agent that takes input, uses stored knowledge, and gives responses",
//         component_description:
//           "An AI agent that takes input, uses stored knowledge, and gives responses",
//         component_name: {
//           id: "component_name",
//           label: "Component Name",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for component",
//           default_value: "Agent",
//           auto_generated: false,
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "agent",
//             label: "Agent",
//             type: "api_dropdown",
//             api_endpoint: "/v1/agents",
//             api_json_path_for_label: "$.data.name",
//             api_json_path_for_value: "$.data.id",
//             regex_validation: "",
//             is_required: true,
//             tooltip: "select the agent from the list",
//             default_value: "",
//             auto_generated: false,
//           },
//           {
//             id: "description",
//             label: "Description",
//             type: "text",
//             regex_validation: "^[a-zA-Z0-9]{32}$",
//             is_required: false,
//             tooltip: "description note for the agent",
//             default_value: "",
//             auto_generated: false,
//           },
//           {
//             id: "agent_instruction",
//             label: "Instruction",
//             type: "text",
//             regex_validation: "^[a-zA-Z0-9]{32}$",
//             is_required: true,
//             tooltip: "Provide specific instructions for the agent",
//             default_value: "",
//             auto_generated: false,
//           },
//           {
//             id: "recursion_limit",
//             label: "Recursion Limit",
//             type: "counter",
//             regex_validation: "",
//             default_value: 3,
//             is_required: true,
//             tooltip: "Set the recursion limit",
//             auto_generated: false,
//             step_value: 1,
//             max_value: 10,
//             min_value: 0,
//           },
//         ],
//         inputs: [
//           {
//             id: "message",
//             label: "Message",
//             support_data_types: ["Message", "Text"],
//             tooltip: "A message for the agent",
//           },
//           {
//             id: "attachment",
//             label: "Attachment",
//             support_data_types: ["Documents"],
//             tooltip: "Attachment input for the agent",
//           },
//           {
//             id: "trigger",
//             label: "Trigger",
//             support_data_types: ["Trigger"],
//             tooltip: "Trigger input for the agent",
//           },
//         ],
//         outputs: [
//           {
//             id: "agent_output",
//             label: "Output",
//             data_type: "Message",
//             tooltip: "The agent's response message",
//           },
//         ],
//       },
//     ],
//   },
//   {
//     group_name: "Router",
//     group_icon_light: "/images/automation/router.svg",
//     group_icon_dark: "/images/automation/router.svg",
//     component_family: "Action Nodes",
//     components: [
//       {
//         component_type: "Conditional Router",
//         component_icon_light: "/images/automation/conditionalRouter.svg",
//         component_icon_dark: "/images/automation/conditionalRouter.svg",
//         component_description:
//           "A router that routes messages based on conditions",
//         component_tool_tip: "A router that routes messages based on conditions",
//         component_name: {
//           id: "component_name",
//           label: "Component Name",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for the component",
//           default_value: "Conditional Router",
//           auto_generated: false,
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "input_edges",
//             label: "Add Path",
//             type: "extendable-component-by-button",
//             is_required: true,
//             tooltip: "Add a new path to the router",
//             extendable_component_properties: [
//               {
//                 id: "input_edge_id",
//                 label: "",
//                 type: "text",
//                 regex_validation: "^[a-zA-Z0-9]{32}$",
//                 is_required: true,
//                 tooltip: "",
//                 default_value: "",
//                 auto_generated: true,
//               },
//               {
//                 id: "input_edge_name",
//                 label: "Name",
//                 type: "text",
//                 regex_validation: "^[a-zA-Z0-9]{32}$",
//                 is_required: true,
//                 tooltip: "Enter the name of the path",
//                 default_value: "",
//                 auto_generated: false,
//               },
//               {
//                 id: "input_edge_condition",
//                 label: "Condition",
//                 type: "dropdown",
//                 regex_validation: "",
//                 is_required: true,
//                 tooltip: "Enter the condition for the path",
//                 default_value: "",
//                 options: [
//                   {
//                     value: "is_equal_to",
//                     label: "Is Equal To",
//                   },
//                   {
//                     value: "is_not_equal_to",
//                     label: "Is Not Equal To",
//                   },
//                 ],
//                 auto_generated: false,
//               },
//               {
//                 id: "input_edge_value",
//                 label: "Value",
//                 type: "text",
//                 regex_validation: "",
//                 is_required: true,
//                 tooltip: "Enter the value for the path",
//                 default_value: "",
//                 auto_generated: false,
//               },
//               {
//                 id: "output_edge_data_type",
//                 label: "",
//                 auto_generated: true,
//                 type: "text",
//                 tooltip: "",
//                 default_value: "Text",
//                 is_required: true,
//               },
//             ],
//           },
//         ],
//         inputs: [
//           {
//             id: "message",
//             label: "Message",
//             support_data_types: ["Text", "Message"],
//             tooltip: "The message that needs to be routed",
//           },
//         ],
//         outputs: [],
//       },
//       {
//         component_icon_light: "/images/automation/aiRouter.svg",
//         component_icon_dark: "/images/automation/aiRouter.svg",
//         component_type: "AI-Router",
//         component_description:
//           "A router that routes messages based on conditions",
//         component_tool_tip: "A router that routes messages based on conditions",
//         component_name: {
//           id: "AI-Router",
//           label: "AI-Router",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for the component",
//           default_value: "AI-Router",
//           auto_generated: false,
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "condition",
//             label: "condition",
//             type: "condition-text",
//             regex_validation: ".*",
//             default_value:
//               "You're supposed to answer the questions based on the data in Zoho Analytics system",
//             tooltip:
//               "Provide instructions for how the router should process messages",
//             is_required: true,
//             auto_generated: false,
//           },
//           {
//             id: "input_edges",
//             label: "",
//             type: "extendable-component-by-bracket",
//             is_required: true,
//             tooltip: "Add a new path to the router",
//             extendable_component_properties: [
//               {
//                 id: "input_edge_id",
//                 label: "",
//                 type: "text",
//                 regex_validation: "^[a-zA-Z0-9]{32}$",
//                 tooltip: "",
//                 default_value: "",
//                 is_required: true,
//                 auto_generated: true,
//               },
//               {
//                 id: "input_edge_name",
//                 label: "Name",
//                 type: "text",
//                 default_value: "PathA",
//                 regex_validation: "^[a-zA-Z0-9]{32}$",
//                 tooltip: "",
//                 is_required: true,
//                 auto_generated: true,
//               },
//               {
//                 id: "input_edge_value",
//                 label: "Value",
//                 type: "text",
//                 default_value: "",
//                 tooltip: "",
//                 regex_validation: "^[a-zA-Z0-9]{32}$",
//                 is_required: true,
//                 auto_generated: true,
//               },
//               {
//                 id: "output_edge_data_type",
//                 label: "",
//                 auto_generated: true,
//                 regex_validation: ".*",
//                 type: "text",
//                 tooltip: "",
//                 is_required: true,
//                 default_value: "Message",
//               },
//             ],
//           },
//         ],
//         inputs: [
//           {
//             id: "message",
//             label: "Message",
//             support_data_types: ["Text", "Message"],
//             tooltip: "The message that needs to be routed",
//           },
//           {
//             id: "trigger",
//             label: "Trigger",
//             support_data_types: ["Trigger"],
//             tooltip: "Attachment input for the agent",
//           },
//         ],
//         outputs: [],
//       },
//     ],
//   },
//   {
//     group_name: "Knowledge Base",
//     group_icon_light: "/images/automation/knowledgeBase.svg",
//     group_icon_dark: "/images/automation/knowledgeBase.svg",
//     component_family: "Action Nodes",
//     components: [
//       {
//         component_icon_light: "/images/automation/knowledgeBase.svg",
//         component_icon_dark: "/images/automation/knowledgeBase.svg",
//         component_type: "Knowledge Base",
//         component_description:
//           "A knowledge base that stores information for the AI agent",
//         component_tool_tip:
//           "A knowledge base that stores information for the AI agent",
//         component_name: {
//           id: "Knowledge Base",
//           label: "Knowledge Base",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for the component",
//           default_value: "Knowledge Base",
//           auto_generated: false,
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "collection_name",
//             label: "Collection Name",
//             type: "api_dropdown",
//             api_endpoint: "/v1/knowledge-base",
//             api_json_path_for_label: "$.data.name",
//             api_json_path_for_value: "$.data.id",
//             regex_validation: ".*",
//             is_required: true,
//             default_value: "",
//             tooltip:
//               "Select the collection or dataset within the knowledge base.",
//             auto_generated: false,
//           },
//         ],
//         outputs: [
//           {
//             id: "data_output",
//             label: "Data Output",
//             data_types: "Documents",
//             tooltip:
//               "The processed data from the knowledge base to be passed to the agent.",
//           },
//         ],
//       },
//     ],
//   },
//   {
//     group_name: "Trigger",
//     group_icon_light: "/images/automation/schedule.svg",
//     group_icon_dark: "/images/automation/schedule.svg",
//     component_family: "Trigger Nodes",
//     components: [
//       {
//         component_icon_light: "/images/automation/schedule.svg",
//         component_icon_dark: "/images/automation/schedule.svg",
//         component_type: "Trigger",
//         component_description: "A trigger that initiates the workflow",
//         component_tool_tip: "A trigger that initiates the workflow",
//         component_name: {
//           id: "Trigger",
//           label: "Trigger",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for the component",
//           default_value: "Schedule",
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "schedule_type",
//             label: "Schedule Type",
//             type: "dropdown",
//             regex_validation: ".*",
//             options: [
//               {
//                 value: "every_hour",
//                 label: "Every Hour",
//               },
//               {
//                 value: "every_day",
//                 label: "Every Day",
//               },
//               {
//                 value: "every_week",
//                 label: "Every Week",
//               },
//               {
//                 value: "every_month",
//                 label: "Every Month",
//               },
//               {
//                 value: "custom",
//                 label: "Custom",
//               },
//             ],
//             default_value: "every_hour",
//             is_required: true,
//             tooltip: "Defines when the trigger should execute",
//             auto_generated: false,
//             extendable_properties_by_options: [
//               {
//                 id: "schedule_type",
//                 value: "custom",
//                 extendable_component_properties: [
//                   {
//                     id: "input_edge_id",
//                     label: "",
//                     type: "text",
//                     regex_validation: "^[a-zA-Z0-9]{32}$",
//                     tooltip: "",
//                     default_value: "",
//                     is_required: true,
//                     auto_generated: true,
//                   },
//                   {
//                     id: "input_edge_name",
//                     label: "",
//                     type: "text",
//                     regex_validation: "^[a-zA-Z0-9]{32}$",
//                     tooltip: "",
//                     default_value: "",
//                     is_required: true,
//                     auto_generated: true,
//                   },
//                   {
//                     id: "minutes_in_hour",
//                     label: "Minutes In Hour",
//                     type: "dropdown",
//                     options: [
//                       {
//                         value: "0",
//                         label: "0",
//                       },
//                       {
//                         value: "15",
//                         label: "15",
//                       },
//                       {
//                         value: "30",
//                         label: "30",
//                       },
//                       {
//                         value: "45",
//                         label: "45",
//                       },
//                     ],

//                     default_value: "0",
//                     is_required: true,
//                     regex_validation: ".*",
//                     tooltip: "Select the minutes in an hour for the trigger",
//                     auto_generated: false,
//                   },
//                   {
//                     id: "timezone",
//                     label: "Timezone",
//                     type: "dropdown",
//                     options: [
//                       {
//                         value: "utc",
//                         label: "UTC",
//                       },
//                       {
//                         value: "ist",
//                         label: "IST",
//                       },
//                       {
//                         value: "pst",
//                         label: "PST",
//                       },
//                       {
//                         value: "est",
//                         label: "EST",
//                       },
//                     ],

//                     default_value: "UTC",
//                     regex_validation: ".*",
//                     is_required: true,
//                     tooltip: "Select the timezone for the trigger",
//                     auto_generated: false,
//                   },
//                 ],
//               },
//             ],
//           },
//         ],
//         outputs: [
//           {
//             id: "output_block",
//             label: "Output Block",
//             data_type: "Trigger",
//             tooltip:
//               "References the next component to execute after the router",
//           },
//         ],
//       },
//     ],
//   },
//   {
//     group_name: "Prompt Builder",
//     group_icon_light: "/images/automation/promptGenerator.svg",
//     group_icon_dark: "/images/automation/promptGenerator.svg",
//     component_family: "Action Nodes",
//     components: [
//       {
//         component_icon_light: "/images/automation/promptGenerator.svg",
//         component_icon_dark: "/images/automation/promptGenerator.svg",
//         component_type: "Static Prompt",
//         component_description:
//           "Prepares prompt from the base instruction and parameterized values",
//         component_tool_tip:
//           "Prepares prompt from the base instruction and parameterized values",
//         component_name: {
//           id: "Static Prompt",
//           label: "Static Prompt",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for the component",
//           default_value: "Static Prompt",
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "parameterized_brackets",
//             label: "Prompt",
//             type: "extendable-component-by-bracket",
//             regex_validation: ".*",
//             is_required: true,
//             edges: true,
//             edges_type: "input",
//             tooltip:
//               "Define the parameterized brackets for the prompt generator",
//             auto_generated: true,
//             extendable_component_properties: [
//               {
//                 id: "input_edge_id",
//                 label: "",
//                 type: "text",
//                 regex_validation: "^[a-zA-Z0-9]{32}$",
//                 tooltip: "",
//                 default_value: "",
//                 auto_generated: true,
//                 is_required: true,
//               },
//               {
//                 id: "input_edge_name",
//                 label: "",
//                 type: "text",
//                 regex_validation: "^[a-zA-Z0-9]{32}$",
//                 tooltip: "",
//                 default_value: "",
//                 auto_generated: true,
//                 is_required: true,
//               },
//             ],
//           },
//         ],
//         inputs: [
//           {
//             id: "message_in-x",
//             label: "Msg-In-x",
//             support_data_types: ["Message", "Text"],
//             tooltip: "Represents the input message for the prompt generator",
//           },
//         ],
//         outputs: [
//           {
//             id: "compiled_prompt",
//             label: "Compiled Prompt",
//             data_types: "Text",
//             tooltip: "The generated prompt output",
//           },
//         ],
//       },
//       {
//         component_icon_light: "/images/automation/promptGenerator.svg",
//         component_icon_dark: "/images/automation/promptGenerator.svg",
//         component_type: "AI Prompt",
//         component_description:
//           "An AI agent that prepares a prompt for the user based on the base instruction and parameterized values",
//         component_tool_tip:
//           "An AI agent that prepares a prompt for the user based on the base instruction and parameterized values",
//         component_name: {
//           id: "AI Prompt",
//           label: "AI Prompt",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for the component",
//           default_value: "AI Prompt",
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "llm-model",
//             label: "Select Model",
//             type: "dropdown",
//             options: [
//               {
//                 value: "gpt_40",
//                 label: "GPT-4o",
//               },
//               {
//                 value: "gpt_35",
//                 label: "GPT-3.5",
//               },
//               {
//                 value: "gpt_4",
//                 label: "GPT-4",
//               },
//               {
//                 value: "llama",
//                 label: "Llama",
//               },

//               {
//                 value: "mistral",
//                 label: "Mistral",
//               },
//             ],
//             regex_validation: ".*",
//             is_required: true,
//             tooltip: "Define the model for the prompt generator",
//             auto_generated: false,
//           },
//           {
//             id: "temperature",
//             label: "Temperature",
//             type: "counter",
//             regex_validation: "[0-1]",
//             is_required: true,
//             tooltip: "Define the temperature for the prompt generator",
//             auto_generated: false,
//             default_value: 0.5,
//             step_value: 0.1,
//             max_value: 1,
//             min_value: 0,
//           },
//           {
//             id: "parameterized_brackets",
//             label: "prompt",
//             type: "extendable-component-by-bracket",
//             regex_validation: ".*",
//             is_required: true,
//             edges: true,
//             edges_type: "input",
//             tooltip:
//               "Define the parameterized brackets for the prompt generator",
//             auto_generated: true,
//             extendable_component_properties: [
//               {
//                 id: "input_edge_id",
//                 label: "",
//                 type: "text",
//                 regex_validation: "^[a-zA-Z0-9]{32}$",
//                 tooltip: "",
//                 default_value: "",
//                 auto_generated: true,
//                 is_required: true,
//               },
//               {
//                 id: "input_edge_name",
//                 label: "",
//                 type: "text",
//                 regex_validation: "^[a-zA-Z0-9]{32}$",
//                 tooltip: "",
//                 default_value: "",
//                 auto_generated: true,
//                 is_required: true,
//               },
//             ],
//           },
//         ],
//         inputs: [
//           {
//             id: "message_in-x",
//             label: "Msg-In-x",
//             support_data_types: ["Message", "Text"],
//             tooltip: "Represents the input message for the prompt generator",
//           },
//         ],
//         outputs: [
//           {
//             id: "compiled_prompt",
//             label: "Compiled Prompt",
//             data_types: "Message",
//             tooltip: "The ai generated prompt output",
//           },
//         ],
//       },
//     ],
//   },
//   {
//     group_name: "Data Connector",
//     group_icon_light: "/images/automation/dataSource.svg",
//     group_icon_dark: "/images/automation/dataSource.svg",
//     component_family: "Action Nodes",
//     components: [
//       {
//         component_icon_light: "/images/automation/googleDrive.svg",
//         component_icon_dark: "/images/automation/googleDrive.svg",
//         component_type: "Googel Drive",
//         component_description:
//           "A data loader that uploads or downloads files from Google Drive",
//         component_tool_tip:
//           "A data loader that uploads or downloads files from Google Drive",
//         component_name: {
//           id: "Googel Drive",
//           label: "Google Drive",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for the component",
//           default_value: "Googel Drive",
//           auto_generated: true,
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "action",
//             label: "action",
//             type: "dropdown",
//             options: [
//               {
//                 value: "download",
//                 label: "Download",
//               },
//               {
//                 value: "upload",
//                 label: "Upload",
//               },
//             ],
//             default_value: "Download",
//             regex_validation: ".*",
//             is_required: true,
//             tooltip: "The action to be performed by the loader.",
//             auto_generated: false,
//           },
//           {
//             id: "google-api-key",
//             label: "Google API Key",
//             type: "text",
//             default_value: "aswc-wjce-uiom-uhnp",
//             is_secured: true,
//             regex_validation: ".*",
//             is_required: true,
//             tooltip:
//               "The key used for authentication with the Google Drive service.",
//             auto_generated: false,
//           },
//           {
//             id: "files_path",
//             label: "Files Path",
//             type: "text",
//             default_value: "",
//             regex_validation: ".*",
//             is_required: true,
//             tooltip: "List of files to be uploaded or downloaded.",
//             auto_generated: false,
//           },
//         ],
//         inputs: [
//           {
//             id: "data_input",
//             label: "Data Input",
//             support_data_types: ["Documents"],
//             tooltip:
//               "Input data for the loader in read mode. Only visible if mode is set to 'Read'.",
//           },
//           {
//             id: "trigger",
//             label: "Trigger",
//             support_data_types: ["Trigger"],
//             tooltip: "Attachment input for the agent",
//           },
//         ],
//         outputs: [
//           {
//             id: "data_output",
//             label: "Data Output",
//             data_types: ["Documents"],
//             tooltip:
//               "Output data from the loader in write mode. Only visible if mode is set to 'Write'.",
//           },
//         ],
//       },
//     ],
//   },
//   {
//     group_name: "Iterate",
//     group_icon_light: "/images/automation/loop.svg",
//     group_icon_dark: "/images/automation/loop.svg",
//     component_family: "Action Nodes",
//     components: [
//       {
//         component_icon_light: "/images/automation/loop.svg",
//         component_icon_dark: "/images/automation/loop.svg",
//         component_type: "Iterate",
//         component_description:
//           "A loop that repeats a set of actions until a condition is met",
//         component_tool_tip:
//           "A loop that repeats a set of actions until a condition is met",
//         component_name: {
//           id: "iterate",
//           label: "Iterate",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for component",
//           default_value: "Iterate",
//           auto_generated: false,
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "bounding_box",
//             label: "",
//             type: "",
//             regex_validation: ".*",
//             is_required: true,
//             tooltip: "The bounding box for the loop",
//             default_value: "",
//             auto_generated: true,
//           },
//         ],
//         inputs: [
//           {
//             id: "input_payload",
//             label: "Input Payload",
//             type: ["Message", "Documents"],
//             tooltip:
//               "Holds a list of arbitrary events/data that need to be processed dynamically.",
//           },
//         ],
//         outputs: [
//           {
//             id: "trigger",
//             label: "Trigger",
//             data_type: ["Trigger"],
//             tooltip:
//               "The next trigger along with the processed payload of the arbitrary event.",
//           },
//         ],
//       },
//     ],
//   },
//   {
//     group_name: "Human Review",
//     group_icon_light: "/images/automation/promptGenerator.svg",
//     group_icon_dark: "/images/automation/promptGenerator.svg",
//     component_family: "Action Nodes",
//     components: [
//       {
//         component_icon_light: "/images/automation/promptGenerator.svg",
//         component_icon_dark: "/images/automation/promptGenerator.svg",
//         component_type: "Human Review",
//         component_description:
//           "A human agent that can interrupt the workflow and provide feedback to the Workflow",
//         component_tool_tip:
//           "A human agent that can interrupt the workflow and provide feedback to the Workflow",
//         component_name: {
//           id: "Human Review",
//           label: "Human Review",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for component",
//           default_value: "Human Review",
//           auto_generated: false,
//         },
//         component_id: {
//           id: "component_id",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "approvers",
//             label: "Approvers",
//             type: "api_dropdown",
//             api_endpoint: "/user",
//             api_json_path_for_label: "$.data.name",
//             api_json_path_for_value: "$.data.id",
//             regex_validation: "",
//             is_required: true,
//             tooltip:
//               "The users who will be notified to approve or reject the workflow",
//             auto_generated: false,
//           },
//         ],
//         runtime_inputs: [
//           {
//             id: "action",
//             label: "Action",
//             type: "dropdown",
//             options: [
//               {
//                 value: "approve",
//                 label: "Approved",
//               },
//               {
//                 value: "reject",
//                 label: "Rejected",
//               },
//             ],
//             is_required: true,
//             tooltip:
//               "The action to be performed by the human review. if it's approved, the workflow will continue, if it's rejected, the workflow will stop",
//             auto_generated: false,
//           },
//           {
//             id: "user_feedback",
//             label: "User Feedback",
//             support_data_types: ["Text"],
//             is_required: true,
//             tooltip:
//               "This will be used to improve the next execution of this workflow",
//           },
//         ],
//         inputs: [
//           {
//             id: "input_msg",
//             label: "Input msg",
//             support_data_types: ["Message"],
//             is_required: true,
//             tooltip: "The message that needs to be routed",
//           },
//         ],
//         outputs: [
//           {
//             id: "send_msg_human",
//             label: "Send Msg User",
//             data_types: "Message",
//             tooltip: "Routes the email-related conversations",
//           },
//           {
//             id: "node_output",
//             label: "Output",
//             data_types: "Text",
//             tooltip:
//               "Verify the output of the human interrupt with human feedback",
//           },
//         ],
//       },
//     ],
//   },
//   {
//     group_name: "Notification",
//     group_icon_light: "/images/automation/notification.svg",
//     group_icon_dark: "/images/automation/notification.svg",
//     component_family: "Action Nodes",
//     components: [
//       {
//         component_icon_light: "/images/automation/notification.svg",
//         component_icon_dark: "/images/automation/notification.svg",
//         component_type: "Send Email from Gmail",
//         component_description:
//           "An email service that sends emails using a Gmail account",
//         component_tool_tip:
//           "An email service that sends emails using a Gmail account",
//         component_name: {
//           id: "Gmail Alert",
//           label: "Gmail Alert",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for the component",
//           default_value: "Email Alert",
//           auto_generated: false,
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "smtp_email",
//             label: "Email Address",
//             type: "text",
//             default_value: "",
//             regex_validation: ".+@.+\\..+",
//             is_required: true,
//             tooltip: "The email account used to send the email.",
//             auto_generated: false,
//           },
//           {
//             id: "smtp_password",
//             label: "Access Key",
//             type: "text",
//             regex_validation: ".*",
//             default_value: "aswc-wjce-uiom-uhnp",
//             is_required: true,
//             tooltip: "The credientials used to authenticate the email account.",
//             auto_generated: false,
//           },
//           {
//             id: "receiver_email_address",
//             label: "Receiver Email Address",
//             type: "text",
//             regex_validation: ".+@.+\\..+",
//             default_value: "",
//             is_required: false,
//             tooltip: "The email address of the recipient.",
//             auto_generated: false,
//           },
//         ],
//         inputs: [
//           {
//             id: "messages",
//             label: "Email Input",
//             support_data_types: ["Message"],
//             tooltip:
//               "Incoming email data for processing. Visible only in Write mode.",
//           },
//         ],
//         outputs: [],
//       },
//     ],
//   },
//   {
//     group_name: "Text Input",
//     group_icon_light: "/images/automation/agent.svg",
//     group_icon_dark: "/images/automation/agent.svg",
//     component_family: "Action Nodes",
//     components: [
//       {
//         component_icon_light: "/images/automation/agent.svg",
//         component_icon_dark: "/images/automation/agent.svg",
//         component_type: "Text Input",
//         component_tool_tip:
//           "A text input component that takes input from the user",
//         component_description:
//           "A text input component that takes input from the user",
//         component_name: {
//           id: "component_name",
//           label: "Component Name",
//           type: "text",
//           regex_validation: "^[a-zA-Z0-9]{32}$",
//           is_required: true,
//           tooltip: "Enter your Name for component",
//           default_value: "Text Input",
//           auto_generated: false,
//         },
//         component_id: {
//           id: "Component ID",
//           label: "",
//           type: "uuid",
//           regex_validation: ".*",
//           is_required: true,
//           tooltip: "",
//           default_value: "",
//           auto_generated: true,
//         },
//         predefined_properties: [
//           {
//             id: "text_input",
//             label: "Text Input",
//             type: "text_area",
//             regex_validation: "",
//             is_required: true,
//             tooltip: "description note for the agent",
//             default_value: "",
//             auto_generated: false,
//           },
//         ],
//         inputs: [],
//         outputs: [
//           {
//             id: "text_output",
//             label: "Text Output",
//             data_type: "Text",
//             tooltip: "The text input from the user",
//           },
//         ],
//       },
//     ],
//   },
// ];

export const INITIAL_TRIGGER_NODE_DATA = {
  component_id: {
    id: "trigger-handler-node-1",
    label: "",
    type: "uuid",
    regex_validation: ".*",
    is_required: true,
    tooltip: "",
    default_value: "",
    value: "trigger-handler-node-1",
  },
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
};

export const INITIAL_ACTION_NODE_DATA = {
  component_id: {
    id: "action-handler-node-1",
    label: "",
    type: "uuid",
    regex_validation: ".*",
    is_required: true,
    tooltip: "",
    default_value: "",
    value: "action-handler-node-1",
  },
  component_type: "Action",
  component_family: NODE_FAMILIES.ACTION,
  component_name: {
    default_value: "Add Action",
  },
  isHandler: true,
  inputs: [],
  outputs: [],
};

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

interface WorkflowManifest {
  id: string;
  manifest: NodeGroup[];
}

interface MainResponse<T> {
  data: {
    result: T;
  };
  message: string;
  status: number;
}

export const useWorkflowManifest = () => {
  return useQuery<MainResponse<WorkflowManifest>, Error>({
    queryKey: ["workflow", "manifests"],
    queryFn: () => get("/workflow/manifests"),
    refetchOnWindowFocus: false,
  });
};

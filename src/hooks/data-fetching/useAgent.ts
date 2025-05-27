import { del, get, post, put } from '@/lib/http-client';
import queryClient from '@/lib/query-client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { MainResponse } from './types';
import type { Edge, Node as RfNode } from '@xyflow/react';
export interface Agent {
  id: string;
  name: string;
  description: string;
  sample_prompts: {
    prompt: string;
  }[];
  created_by: string;
  created_on: string;
  updated_by: string;
  updated_on: string;
  created_by_display_name: string;
  agent_icon_uri: string;
  langflow_flow_id: string;
  is_active: boolean;
  is_multi_agent: boolean;
  config: {
    is_langgraph_agent: boolean;
    is_ideaboxai_template_agent: boolean;
    is_knowledge_base_enabled: boolean;
    agents: AgentsConfig[];
    canvas_config: {
      nodes: RfNode[];
      edges: Edge[];
    };
  };

  is_ideaboxai_template_agent: boolean;
  is_knowledge_base_enabled: boolean;
  knowledge_base_id: string;
  agent_instruction: string;
  llm_id: string;
  tools: SavedTool[];
  is_langgraph_agent?: boolean;
}

export interface AgentConfig {
  id: string;
  name: string;
  description: string;
  config: {
    is_ideaboxai_template_agent: boolean;
    is_knowledge_base_enabled: boolean;
    llms: string[];
    agent_instruction: string;
  };
}
export interface CreateAgentData {
  agent_id?: string;
  agent_name: string;
  agent_description: string;
  agent_instruction: string;
  sample_questions: string[];
  is_multi_agent: boolean;
  llm_id: string;
  knowledge_base_id?: string;
  temperature?: number;
  recursive_limit?: number;
  tools: SavedTool[];
  agent_profile_pic: string;
  agent_profile_pic_extension?: string;
  agents_config: AgentsConfig[];
  canvas_config: Record<string, unknown>;
}

// export interface CreateAgentData {
//   agent_id?: string;
//   agent_name: string;
//   agent_description: string;
//   sample_questions: string[];
//   agent_profile_pic_extension: string;
//   agent_profile_pic: string;
//   agents_config: AgentsConfig[];
//   canvas_config: Record<string, unknown>;
// }

export interface AgentsConfig {
  id: string;
  general: {
    name: string;
    description: string;
  };
  configs: {
    model_id: string;
    temperature: number;
    recursive_limit: number;
    instructions: string;
  };
  tools: SavedTool[];
  knowledge_base_id: string;
  sub_agents: AgentsConfig[];
  index?: number;
}

export interface SavedTool {
  tool_id: string;
  configs: Record<string, any>[];
}

export const useGetAgents = (disabled?: boolean) => {
  return useQuery<MainResponse<{ agents: Agent[] }>, Error>({
    queryKey: ['agents'],
    queryFn: () => get('/agent'),
    enabled: !disabled,
  });
};

export const useGetAgent = (agentId: string) => {
  return useQuery<MainResponse<Agent>, Error>({
    queryKey: ['agent', agentId],
    queryFn: () => get(`/agent/${agentId}/summary`),
    enabled: !!agentId && agentId !== 'new',
  });
};

export const useCreateUpdateAgent = () => {
  return useMutation<MainResponse<Agent>, Error, CreateAgentData>({
    mutationFn: data => put('/agent', data),
    onSuccess: response => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['agent', response.data.id] });
    },
  });
};

export const useDeleteAgent = () => {
  return useMutation<void, Error, string>({
    mutationFn: id => del(`/agent/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
    },
  });
};

export const useBulkDeleteAgent = () => {
  return useMutation<
    void,
    Error,
    {
      agent_ids: string[];
    }
  >({
    mutationFn: data => post(`/agent/bulk-delete`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
    },
  });
};

export const useGetAgentConfig = (agentId: string) => {
  return useQuery<MainResponse<AgentConfig>, Error>({
    queryKey: ['agentConfig', agentId],
    queryFn: () => get(`/agent/${agentId}/config`),
    enabled: !!agentId,
  });
};

export const useUpdateAgentConfig = () => {
  return useMutation<
    AgentConfig,
    Error,
    { id: string; description?: string; agent_instruction?: string }
  >({
    mutationFn: ({ id, agent_instruction, description }) =>
      put(`/agent/${id}/config`, { agent_instruction, description }),
  });
};

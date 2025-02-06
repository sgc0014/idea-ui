import { del, get, post, put } from "@/lib/http-client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MainResponse } from "./types";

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
  language_model?: string;
  instruction?: string;
}

interface CreateAgentData {
  name: string;
  description: string;
  // Add other creation parameters as needed
}

export const useGetAgents = () => {
  return useQuery<MainResponse<{ agents: Agent[] }>, Error>({
    queryKey: ["agents"],
    queryFn: () => get("/agent")
  });
};

export const useGetAgent = (agentId: string) => {
  return useQuery<MainResponse<Agent>, Error>({
    queryKey: ["agent", agentId],
    queryFn: () => get(`/agent/${agentId}/summary`),
    enabled: !!agentId
  });
};

export const useCreateAgent = () => {
  return useMutation<Agent, Error, CreateAgentData>({
    mutationFn: (data) => post("/agent", data)
  });
};

export const useUpdateAgent = () => {
  return useMutation<Agent, Error, { id: string; data: Partial<CreateAgentData> }>({
    mutationFn: ({ id, data }) => put(`/agent/${id}`, data)
  });
};

export const useDeleteAgent = () => {
  return useMutation<void, Error, string>({
    mutationFn: (id) => del(`/agent/${id}`)
  });
};

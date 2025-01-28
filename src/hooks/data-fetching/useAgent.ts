import { get, post } from "@/lib/http-client";
import { useMutation, useQuery } from "@tanstack/react-query";

interface Agent {
  id: string;
  name: string;
  description: string;
  // Add other agent properties as needed
}

interface CreateAgentData {
  name: string;
  description: string;
  // Add other creation parameters as needed
}

export const useGetAgents = () => {
  return useQuery<Agent[], Error>({
    queryKey: ["agents"],
    queryFn: () => get("/agent")
  });
};

export const useGetAgent = (agentId: string) => {
  return useQuery<Agent, Error>({
    queryKey: ["agent", agentId],
    queryFn: () => get(`/agent/${agentId}`),
    enabled: !!agentId
  });
};

export const useCreateAgent = () => {
  return useMutation<Agent, Error, CreateAgentData>({
    mutationFn: (data) => post("/agent", data)
  });
};

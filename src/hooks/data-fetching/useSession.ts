import { del, get, post, put } from "@/lib/http-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MainResponse } from "./types";

export interface Session {
  id: string;
  agent_id: string;
  langflow_session_id: string;
  user_id: string;
  session_name: string;
  created_on: string;
  updated_on: string;
  is_active: boolean;
}

interface CreateSessionData {
  session_name: string;
}

interface UpdateSessionData {
  id: string;
  data: { new_session_name: string };
}

export const useGetSessions = (agentId: string) => {
  return useQuery<MainResponse<{ agent_sessions: Session[] }>, Error>({
    queryKey: ["sessions", agentId],
    queryFn: () => get(`/agent/${agentId}/session`),
    enabled: !!agentId
  });
};

export const useCreateSession = (agentId: string) => {
  const queryClient = useQueryClient();
  return useMutation<MainResponse<Session>, Error, CreateSessionData>({
    mutationFn: (data) => post(`/agent/${agentId}/session`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", agentId] });
    }
  });
};

export const useUpdateSession = (agentId: string) => {
  const queryClient = useQueryClient();
  return useMutation<MainResponse<Session>, Error, UpdateSessionData>({
    mutationFn: ({ id, data }) => put(`/agent/${agentId}/session/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", agentId] });
    }
  });
};

export const useDeleteSession = (agentId: string) => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (sessionId) => del(`/agent/${agentId}/session/${sessionId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", agentId] });
    }
  });
};

import { del, get, post, put } from "@/lib/http-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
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
  let controller: AbortController | null = null;
  const queryClient = useQueryClient();

  const mutation = useMutation<MainResponse<Session>, Error, CreateSessionData>({
    mutationFn: async (data) => {
      controller = new AbortController();
      return await post(`/agent/${agentId}/session`, data, {
        signal: controller.signal
      });
    },
    onSettled: () => {
      controller = null;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", agentId] });
    }
  });

  const cancelRequest = () => {
    if (controller) {
      controller.abort();
      console.log("The session creation has been cancelled by user!");
    }
  };

  return { ...mutation, cancelRequest, isPending: mutation.isPending };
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
  const router = useRouter();
  return useMutation<void, Error, string>({
    mutationFn: (sessionId) => del(`/agent/${agentId}/session/${sessionId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", agentId] });
      router.push(`/dashboard/agents/${agentId}/chat`);
    }
  });
};

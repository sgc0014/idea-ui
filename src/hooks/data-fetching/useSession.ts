import { del, get, post } from "@/lib/http-client";
import { useMutation, useQuery } from "@tanstack/react-query";

interface Session {
  id: string;
  name: string;
  createdOn: string;
  createdBy: string;
}

interface CreateSessionData {
  session_name: string;
}

export const useGetSessions = (agentId: string) => {
  return useQuery<{ sessions: Session[] }, Error>({
    queryKey: ["sessions", agentId],
    queryFn: () => get(`/agent/${agentId}/session`),
    enabled: !!agentId
  });
};

export const useCreateSession = (agentId: string) => {
  return useMutation<Session, Error, CreateSessionData>({
    mutationFn: (data) => post(`/agent/${agentId}/session`, data)
  });
};

export const useDeleteSession = (agentId: string) => {
  return useMutation<void, Error, string>({
    mutationFn: (sessionId) => del(`/agent/${agentId}/session/${sessionId}`)
  });
};

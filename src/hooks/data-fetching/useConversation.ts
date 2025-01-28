import { get, post } from "@/lib/http-client";
import { useMutation, useQuery } from "@tanstack/react-query";

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  createdAt: string;
}

interface Conversation {
  id: string;
  messages: Message[];
  sessionId: string;
  agentId: string;
}

interface SendMessageData {
  content: string;
}

export const useGetConversation = (agentId: string, sessionId: string) => {
  return useQuery<Conversation, Error>({
    queryKey: ["conversation", agentId, sessionId],
    queryFn: () => get(`/agent/${agentId}/session/${sessionId}/conversation`),
    enabled: !!agentId && !!sessionId
  });
};

export const useSendMessage = (agentId: string, sessionId: string) => {
  return useMutation<Message, Error, SendMessageData>({
    mutationFn: (data) => post(`/agent/${agentId}/session/${sessionId}/conversation`, data)
  });
};

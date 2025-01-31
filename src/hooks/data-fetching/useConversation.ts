import { get, post } from "@/lib/http-client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MainResponse } from "./types";

interface GetConversations {
  session_id: string;
  conversations: {
    conversation: {
      user_message: string;
      agent_response: AgentResponse;
      conversation_datetime: string;
      user_id: string;
      user_display_name: string;
      attachments: any[];
    }[];
  };
}

interface AgentStep {
  step_name: string;
  step_output: string;
}
interface AgentResponse {
  message: string;
  agent_steps: AgentStep[];
  references: any[];
}

interface SendMessageData {
  user_message: string;
  attachments_ids?: string[];
}

export const useGetConversation = (agentId: string, sessionId: string, skip: boolean = false) => {
  console.log("setSkipInitialFetch", skip);
  return useQuery<MainResponse<GetConversations>, Error>({
    queryKey: ["conversation", agentId, sessionId],
    queryFn: () => get(`/agent/${agentId}/session/${sessionId}/conversation`),
    enabled: skip ? false : !!agentId && !!sessionId
  });
};

export const useSendMessage = (agentId: string, sessionId: string) => {
  return useMutation<MainResponse<AgentResponse>, Error, SendMessageData>({
    mutationFn: (data) => post(`/agent/${agentId}/session/${sessionId}/conversation`, data)
  });
};

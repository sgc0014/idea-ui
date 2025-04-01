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

export interface AgentStep {
  step_name: string;
  step_output: string;
  done?: boolean;
  type?: "tool_call" | "final_message";
  order_index?: number;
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

export const useGetConversation = (agentId: string, sessionId: string, skip: boolean = false, isPollingEnabled: boolean = false) => {
  return useQuery<MainResponse<GetConversations>, Error>({
    queryKey: ["conversation", agentId, sessionId],
    queryFn: () => get(`/agent/${agentId}/session/${sessionId}/conversation${isPollingEnabled ? "?is_langgraph_agent=true" : ""}`),
    enabled: skip ? false : !!agentId && !!sessionId
  });
};

export const useSendMessage = (agentId: string, sessionId: string) => {
  let controller: AbortController | null = null;

  const mutation = useMutation<MainResponse<AgentResponse>, Error, SendMessageData>({
    mutationFn: async (data) => {
      controller = new AbortController();

      return await post(`/agent/${agentId}/session/${sessionId}/conversation`, data, {
        signal: controller.signal
      });
    },
    onSettled: () => {
      controller = null;
    }
  });

  const cancelRequest = () => {
    if (controller) {
      controller.abort();
      console.log("The message query has cancelled by user!");
    }
  };

  return { ...mutation, cancelRequest };
};

interface InitiateConversation {
  session_id: string;
  process_id: string;
}

export const useInitiateConversation = (agentId: string, sessionId: string) => {
  let controller: AbortController | null = null;

  const mutation = useMutation<MainResponse<InitiateConversation>, Error, SendMessageData>({
    mutationFn: async (data) => {
      controller = new AbortController();

      return await post(`/agent/${agentId}/session/${sessionId}/initiate_conversation`, data, {
        signal: controller.signal
      });
    },
    onSettled: () => {
      controller = null;
    }
  });

  const cancelRequest = () => {
    if (controller) {
      controller.abort();
      console.log("The initiate conversation request has been cancelled by user!");
    }
  };

  return { ...mutation, cancelRequest };
};

interface GetSteps {
  steps: AgentStep[];
}

export const useGetSteps = (agentId: string, sessionId: string, processId: string, skip: boolean = false) => {
  return useQuery<MainResponse<GetSteps>, Error>({
    queryKey: ["steps", agentId, sessionId, processId],
    queryFn: () => get(`/agent/${agentId}/session/${sessionId}/steps?process_id=${processId}`),
    enabled: skip ? false : !!agentId && !!sessionId && !!processId,
    refetchInterval: (query) => {
      const steps = query?.state.data?.data.steps;
      if (!steps || steps.length === 0) return 200;
      const lastStep = steps[steps.length - 1];
      return lastStep.type === "final_message" && !lastStep.done ? false : 200;
    }
  });
};

import { InputType } from "@/components/ui/input-with-label";
import { get, post } from "@/lib/http-client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { MainResponse } from "./types";

interface LLM {
  display_name: string;
  id: string;
  is_active: boolean;
  model_code: string;
  model_provider: string;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  tool_group: string;
  tool_icon_uri: string;
  is_active: boolean;
  is_config_required: boolean;
}

export interface ToolManifest {
  tool_manifest: {
    configs: ToolConfig[];
    tool_id: string;
    is_config_required: boolean;
  };
}

export interface ToolConfig {
  id: string;
  type: InputType;
  label: string;
  tooltip: string;
  is_required: string;
  regex_validation: string;
  options?: { label: string; value: string }[];
}

interface GenerateInstructionRequest {
  agent_name: string;
  agent_description: string;
  draft_instruction: string;
}

interface GenerateSampleQuestionRequest {
  agent_name: string;
  agent_description: string;
  agent_instruction: string;
  current_draft_question: string;
  other_sample_questions: string[];
}

export const useGetLLMs = () => {
  return useQuery<MainResponse<{ llms: LLM[] }>, Error>({
    queryKey: ["llms"],
    queryFn: () => get("/agent/llm")
  });
};

export const useGetTools = () => {
  return useQuery<MainResponse<{ tools: Tool[] }>, Error>({
    queryKey: ["tools"],
    queryFn: () => get("/agent/tool")
  });
};

export const useGetToolManifest = (toolId?: string) => {
  return useQuery<MainResponse<ToolManifest>, Error>({
    queryKey: ["toolManifest", toolId],
    queryFn: () => get(`/agent/tool/${toolId}`),
    enabled: !!toolId
  });
};

export const useGenerateAgentInstruction = () => {
  const controllerRef = useRef<AbortController | null>(null);

  const mutation = useMutation<MainResponse<{ generated_instruction: string; draft_instruction: string }>, Error, GenerateInstructionRequest>({
    mutationFn: async (data) => {
      // Abort any existing request
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
      // Create new controller for this request
      controllerRef.current = new AbortController();
      return await post("/agent/llm/agent-instruction", data, {
        signal: controllerRef.current.signal
      });
    },
    onSettled: () => {
      controllerRef.current = null;
    }
  });

  const cancelRequest = useCallback(() => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (controllerRef.current) {
        controllerRef.current.abort();
        controllerRef.current = null;
      }
    };
  }, []);

  return { ...mutation, cancelRequest };
};

export const useGenerateSampleQuestion = () => {
  const controllerRef = useRef<AbortController | null>(null);

  const mutation = useMutation<MainResponse<{ sample_question: string; current_draft_question: string }>, Error, GenerateSampleQuestionRequest>({
    mutationFn: async (data) => {
      // Abort any existing request
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
      // Create new controller for this request
      controllerRef.current = new AbortController();
      return await post("/agent/llm/sample-question", data, {
        signal: controllerRef.current.signal
      });
    },
    onSettled: () => {
      controllerRef.current = null;
    }
  });

  const cancelRequest = useCallback(() => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (controllerRef.current) {
        controllerRef.current.abort();
        controllerRef.current = null;
      }
    };
  }, []);

  return { ...mutation, cancelRequest };
};

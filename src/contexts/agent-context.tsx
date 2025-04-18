import { CreateAgentData, useCreateUpdateAgent, useGetAgent } from "@/hooks/data-fetching/useAgent";
import { toast } from "@/hooks/use-toast";
import { decode_auth_token } from "@/utilities/decode_auth_token";
import { useRouter } from "next/router";
import { ReactNode, createContext, useContext, useEffect, useState } from "react";

export interface AgentContextState extends Partial<CreateAgentData> {
  created_by_display_name: string;
  is_knowledge_base_enabled: boolean;
  is_ideaboxai_template_agent: boolean;
  agent_icon_uri?: string;
  agent_profile_pic_type?: string;
  draft_instruction?: string;
}

interface AgentContextType {
  agentState: AgentContextState;
  setAgentState: (agent: AgentContextState) => void;
  isAgentsFetching: boolean;
  isAgentsCreating: boolean;
  isCreateAgent: boolean;
  handleInputChange: (field: string, value: string | undefined) => void;
  handleSave: () => Promise<void>;
}

const AgentContext = createContext<AgentContextType | undefined>(undefined);

const defaultAgentState: AgentContextState = {
  agent_id: "",
  agent_name: "",
  agent_description: "",
  agent_instruction: "",
  sample_questions: [],
  llm_id: "",
  tools: [],
  agent_profile_pic: "",
  created_by_display_name: "",
  agent_icon_uri: "",
  is_knowledge_base_enabled: false,
  is_ideaboxai_template_agent: false,
  draft_instruction: ""
};

export function AgentProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isCreateAgent = router.query.agent === "new";

  const [agentState, setAgentState] = useState<AgentContextState>(defaultAgentState);

  const { data: agentResponse, isLoading } = useGetAgent(router.query.agent as string);
  const { mutateAsync: createUpdateAgent, isPending } = useCreateUpdateAgent();

  useEffect(() => {
    if (agentResponse?.data) {
      const agent = agentResponse.data;
      setAgentState({
        agent_id: agent.id,
        agent_name: agent.name,
        agent_description: agent.description,
        agent_instruction: agent.agent_instruction,
        sample_questions: agent.sample_prompts.map((p) => p.prompt),
        llm_id: agent.llm_id,
        tools: agent.tools,
        agent_profile_pic: "",
        created_by_display_name: agent.created_by_display_name,
        agent_icon_uri: agent.agent_icon_uri,
        is_knowledge_base_enabled: agent.is_knowledge_base_enabled,
        is_ideaboxai_template_agent: agent.is_ideaboxai_template_agent,
        knowledge_base_id: agent.knowledge_base_id
      });
    }
  }, [agentResponse]);

  useEffect(() => {
    const user = decode_auth_token();
    if (router.query.agent === "new") {
      setAgentState((prev) => ({ ...prev, created_by_display_name: user?.name || user?.email || "" }));
    }
  }, [router]);

  const handleInputChange = (field: string, value: string | undefined) => {
    setAgentState((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  function validateAgent(agent: AgentContextState) {
    const errors: { [key: string]: string } = {};

    if (!agent.agent_name) {
      errors.agent_name = "Agent name is required";
    }

    if (!agent.agent_description) {
      errors.agent_description = "Agent description is required";
    }

    if (!agent.agent_instruction) {
      errors.agent_instruction = "Agent instruction is required";
    }

    if (!agent.llm_id) {
      errors.llm_id = "Language model is required";
    }

    return errors;
  }

  const handleSave = async () => {
    const errors = validateAgent(agentState);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      toast({
        title: firstError,
        variant: "destructive"
      });
      return;
    }
    try {
      const agentData = {
        agent_name: agentState.agent_name,
        agent_description: agentState.agent_description,
        agent_instruction: agentState.agent_instruction,
        sample_questions: agentState.sample_questions || [],
        llm_id: agentState.llm_id,
        tools: agentState.tools || [],
        agent_profile_pic: agentState.agent_profile_pic,
        agent_profile_pic_extension: agentState.agent_profile_pic_extension,
        knowledge_base_id: agentState.knowledge_base_id
      } as CreateAgentData;

      if (!isCreateAgent && agentState.agent_id) {
        agentData.agent_id = agentState.agent_id;
      }

      await createUpdateAgent(agentData);
      toast({
        title: "Agent saved"
      });
      router.push("/dashboard/agents");
    } catch (error) {
      console.error("Error saving agent:", error);
      toast({
        title: "Error while saving. Try again",
        variant: "destructive"
      });
    }
  };

  return (
    <AgentContext.Provider
      value={{
        agentState,
        setAgentState,
        isAgentsFetching: isLoading,
        isAgentsCreating: isPending,
        isCreateAgent,
        handleInputChange,
        handleSave
      }}
    >
      {children}
    </AgentContext.Provider>
  );
}

export function useAgent() {
  const context = useContext(AgentContext);
  if (context === undefined) {
    throw new Error("useAgent must be used within an AgentProvider");
  }
  return context;
}

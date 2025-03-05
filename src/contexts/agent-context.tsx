import { CreateAgentData, useCreateUpdateAgent, useGetAgent } from "@/hooks/data-fetching/useAgent";
import { decode_auth_token } from "@/utilities/decode_auth_token";
import { useRouter } from "next/router";
import { ReactNode, createContext, useContext, useEffect, useState } from "react";

export interface AgentContextState extends Partial<CreateAgentData> {
  created_by_display_name: string;
  is_knowledge_base_enabled: boolean;
  is_ideaboxai_template_agent: boolean;
  agent_icon_uri?: string;
}

interface AgentContextType {
  agentState: AgentContextState;
  setAgentState: (agent: AgentContextState) => void;
  isAgentsFetching: boolean;
  isAgentsCreating: boolean;
  isCreateAgent: boolean;
  handleInputChange: (field: string, value: string) => void;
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
  is_ideaboxai_template_agent: false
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
        is_ideaboxai_template_agent: agent.is_ideaboxai_template_agent
      });
    }
  }, [agentResponse]);

  useEffect(() => {
    const user = decode_auth_token();
    if (isCreateAgent) {
      setAgentState((prev) => ({ ...prev, created_by_display_name: user?.name || user?.email || "" }));
    }
  }, [isCreateAgent]);

  const handleInputChange = (field: string, value: string) => {
    setAgentState((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      if (isCreateAgent) {
        // eslint-disable-next-line
        const { agent_id, agent_icon_uri, is_knowledge_base_enabled, created_by_display_name, is_ideaboxai_template_agent, ...agentData } =
          agentState;
        await createUpdateAgent(agentData as CreateAgentData);
      } else if (agentState.agent_id) {
        // eslint-disable-next-line
        const { is_knowledge_base_enabled, agent_icon_uri, created_by_display_name, is_ideaboxai_template_agent, ...agentData } = agentState;
        await createUpdateAgent(agentData as CreateAgentData);
      }
      router.push("/dashboard/agents");
    } catch (error) {
      console.error("Error saving agent:", error);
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

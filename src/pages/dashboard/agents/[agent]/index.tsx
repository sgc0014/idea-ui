import AgentDescription from "@/components/agent/agent-description";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ChatInput } from "@/components/chat-input";
import AgentsLayout from "@/components/layouts/agents-layout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Agent, useGetAgent } from "@/hooks/data-fetching/useAgent";

import GeneralAgentForm from "@/components/agent/create-agent/general";
import KnowledgeBaseForm from "@/components/agent/create-agent/knowledge";
import SampleQuestions from "@/components/agent/create-agent/sample-questions";
import ToolsForm from "@/components/agent/create-agent/tools";
import { decode_auth_token } from "@/utilities/decode_auth_token";
import { useRouter } from "next/router";
import { ReactElement, useEffect, useState } from "react";
import CreateAgentSvg from "../../../../../public/images/createAgentSvg";

export default function AgentPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("general");
  const { data: agentResponse, isLoading } = useGetAgent(router.query.agent as string);

  const [sampleQuestions, setSampleQuestions] = useState<Array<{ prompt: string }>>([]);

  const agent = agentResponse?.data;

  const [agentState, setAgentState] = useState<Partial<Agent>>({
    name: agent?.name || "New Agent",
    description: agent?.description || "",
    instruction: agent?.instruction || "",
    language_model: agent?.language_model || "gpt4",
    created_by_display_name: ""
  });

  useEffect(() => {
    if (agent) {
      setAgentState({
        name: agent.name || "",
        description: agent.description || "",
        instruction: agent.instruction || "",
        language_model: agent.language_model || "gpt4",
        created_by_display_name: agent.created_by_display_name
      });
    }
  }, [agent]);

  useEffect(() => {
    const user = decode_auth_token();
    setAgentState((agent) => ({ ...agent, created_by_display_name: user?.name }));
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setAgentState((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (message: string) => {
    console.log(message);
  };

  const handleSampleQuestionsChange = (questions: Array<{ id: string; title: string; content: string }>) => {
    setSampleQuestions(questions.map((q) => ({ prompt: q.content })));
  };

  return (
    <div className="flex-1 h-screen overflow-hidden">
      <div className="w-full">
        <header className="px-6 py-2 border-b border-b-sidebar-border bg-background-first flex justify-between w-full z-30">
          <Breadcrumbs
            routes={[
              {
                name: "Agents",
                href: "/dashboard/agents"
              },
              {
                name: agentState.name || "",
                href: "/dashboard/agents/new",
                isLoading
              }
            ]}
          />

          <div className="flex justify-end gap-4">
            <Button
              variant="ghost"
              onClick={() => {
                router.push("/dashboard/agents");
              }}
            >
              Cancel
            </Button>
            <Button onClick={() => {}}>Save</Button>
          </div>
        </header>
      </div>

      <div className="flex h-full">
        {/* Left side */}
        <div className="flex-1 min-w-0 flex flex-col pb-20 px-4 bg-background-second">
          <div className={"p-4 flex items-center flex-1"}>
            <div className="max-w-3xl mx-auto w-full">
              <div className="p-5 px-0 flex flex-col gap-7">
                <AgentDescription
                  agent={{
                    ...(agent! || {}),
                    name: agentState.name || "",
                    description: agentState.description || "",
                    created_by_display_name: agentState.created_by_display_name || "",
                    sample_prompts: sampleQuestions
                  }}
                  setDefaultMessage={() => {}}
                  isLoading={isLoading}
                />
              </div>
            </div>
          </div>
          <div>
            <ChatInput onSubmit={handleSubmit} isSending={false} cancelRequest={() => {}} />
          </div>
        </div>

        {/* Right side */}
        <div className="flex-1 border-l border-l-sidebar-border overflow-y-auto bg-background-first">
          <div className="p-4 pb-20 space-y-6">
            <Button className="w-full">
              <CreateAgentSvg />
              Upgrade to Automation
            </Button>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full justify-start h-auto p-0 bg-transparent gap-6">
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="knowledge">Knowledge</TabsTrigger>
                <TabsTrigger value="tools">Tools</TabsTrigger>
                <TabsTrigger value="sample">Sample Questions</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-6">
                <GeneralAgentForm handleInputChange={handleInputChange} agent={agentState} />
              </TabsContent>

              <TabsContent value="knowledge" className="space-y-6">
                <KnowledgeBaseForm />
              </TabsContent>
              <TabsContent value="tools" className="space-y-6">
                <ToolsForm />
              </TabsContent>
              <TabsContent value="sample">
                <SampleQuestions onQuestionsChange={handleSampleQuestionsChange} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}

AgentPage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};

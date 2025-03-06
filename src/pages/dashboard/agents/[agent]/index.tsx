import AgentDescription from "@/components/agent/agent-description";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ChatInput } from "@/components/chat-input";
import AgentsLayout from "@/components/layouts/agents-layout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgentProvider, useAgent } from "@/contexts/agent-context";
import scrollStyles from "@/styles/components/ui/scrollbar.module.css";

import GeneralAgentForm from "@/components/agent/create-agent/general";
import KnowledgeBaseForm from "@/components/agent/create-agent/knowledge";
import SampleQuestions from "@/components/agent/create-agent/sample-questions";
import ToolsForm from "@/components/agent/create-agent/tools";
import { useRouter } from "next/router";
import { ReactElement, useState } from "react";
import {cn} from "@/lib/utils";

export default function AgentPage() {
  return (
    <AgentProvider>
      <AgentPageContent />
    </AgentProvider>
  );
}

function AgentPageContent() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");
  const { agentState, isAgentsCreating, isAgentsFetching, handleSave } = useAgent();

  const handleSubmit = (message: string) => {
    console.log(message);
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
                name: agentState?.agent_name || "New Agent",
                href: "/dashboard/agents/new",
                isLoading: isAgentsFetching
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
            <Button onClick={handleSave} isLoading={isAgentsCreating}>
              Save
            </Button>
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
                    name: agentState.agent_name || "New Agent",
                    description: agentState.agent_description || "",
                    sample_prompts: agentState.sample_questions?.map((q) => ({ prompt: q })) || [],
                    created_by_display_name: agentState.created_by_display_name || "",
                    agent_icon_uri: agentState.agent_icon_uri || "",
                    agent_profile_pic: agentState.agent_profile_pic,
                    agent_profile_pic_type: agentState.agent_profile_pic_type
                  }}
                  setDefaultMessage={() => {}}
                  isLoading={isAgentsFetching}
                />
              </div>
            </div>
          </div>
          <div>
            <ChatInput onSubmit={handleSubmit} isSending={false} cancelRequest={() => {}} />
          </div>
        </div>

        {/* Right side */}
        <div className={cn("flex-1 border-l border-l-sidebar-border overflow-y-auto bg-background-first", scrollStyles.scrollbarStyle)}>
          <div className="p-4 pb-20 space-y-6">
            {/* <Button className="w-full">
              <CreateAgentSvg />
              Upgrade to Automation
            </Button> */}

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full justify-start h-auto p-0 bg-transparent gap-6">
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="knowledge" disabled={!agentState?.is_knowledge_base_enabled}>
                  Knowledge
                </TabsTrigger>
                <TabsTrigger value="tools" disabled={agentState.is_ideaboxai_template_agent}>
                  Tools
                </TabsTrigger>
                <TabsTrigger value="sample">Sample Questions</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-6">
                <GeneralAgentForm />
              </TabsContent>

              <TabsContent value="knowledge" className="space-y-6">
                <KnowledgeBaseForm />
              </TabsContent>
              <TabsContent value="tools" className="space-y-6">
                <ToolsForm />
              </TabsContent>
              <TabsContent value="sample">
                <SampleQuestions />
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

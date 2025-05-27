import { Breadcrumbs } from '@/components/breadcrumbs';
import AgentsLayout from '@/components/layouts/agents-layout';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AgentProvider, useAgent } from '@/contexts/agent-context';

import { AgentCanvas } from '@/components/agent/create-agent/canvas/agent-canvas';
import ConfigurationForm from '@/components/agent/create-agent/configuration';
import GeneralAgentForm from '@/components/agent/create-agent/general';
import SampleQuestions from '@/components/agent/create-agent/sample-questions';
import ToolsForm from '@/components/agent/create-agent/tools';
import { useRouter } from 'next/router';
import { ReactElement, useState } from 'react';

export default function AgentPage() {
  return (
    <AgentProvider>
      <AgentPageContent />
    </AgentProvider>
  );
}

function AgentPageContent() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('general');

  const {
    agentState,
    isAgentsCreating,
    isAgentsFetching,
    handleSave,
    isMultiAgent,
    setIsMultiAgent,
  } = useAgent();

  console.log('agentState', agentState);

  return (
    <div className="flex-1 h-screen overflow-hidden flex flex-col">
      <header className="px-6 py-2 border-b border-b-sidebar-border bg-background-first flex justify-between w-full z-30">
        <Breadcrumbs
          routes={[
            {
              name: 'Agents',
              href: '/dashboard/agents',
            },
            {
              name: agentState?.agent_name || 'New Agent',
              href: '/dashboard/agents/new',
              isLoading: isAgentsFetching,
            },
          ]}
        />

        <div className="flex justify-end gap-4">
          <Button
            variant="ghost"
            onClick={() => {
              router.push('/dashboard/agents');
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} isLoading={isAgentsCreating}>
            Save
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto bg-background-second px-10 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex items-center justify-between mb-2 flex-wrap gap-3">
            <TabsList className="justify-start h-auto p-0 bg-transparent gap-6">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="configuration">Configuration</TabsTrigger>
              {!isMultiAgent && (
                <TabsTrigger value="tools" disabled={agentState?.is_ideaboxai_template_agent}>
                  Tools
                </TabsTrigger>
              )}
              <TabsTrigger value="sample">Sample Questions</TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2 text-sm">
              <span>Multi-Agents</span>
              <Switch checked={isMultiAgent} onCheckedChange={setIsMultiAgent} />
            </div>
          </div>

          <TabsContent value="general" className="space-y-6">
            <GeneralAgentForm />
          </TabsContent>

          <TabsContent value="configuration" className="space-y-6">
            {isMultiAgent ? <AgentCanvas /> : <ConfigurationForm />}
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
  );
}

AgentPage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};

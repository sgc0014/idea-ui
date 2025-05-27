import { Label } from '@/components/ui/label';
import { MultiSelect } from '@/components/ui/multi-select';
import NumberInput from '@/components/ui/number-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select/select';
import { TextareaWithGenerate } from '@/components/ui/textarea-with-generate';
import { Small } from '@/components/ui/typography';
import { useAgent } from '@/contexts/agent-context';
import { useGenerateAgentInstruction, useGetLLMs } from '@/hooks/data-fetching/useAgentMeta';
import { useGetKnowledgeBases } from '@/hooks/data-fetching/useKnowledgebase';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/router';

const ConfigurationForm = () => {
  const {
    agentState,
    handleInputChange,
    setAgentState,
    canvasAgentsPreview,
    configurationPanelOpen,
    selectedNode,
  } = useAgent();
  const { data: llmsData } = useGetLLMs();
  const { data: knowledgebasesData } = useGetKnowledgeBases();
  const llms = llmsData?.data.llms;
  const knowledgebases = knowledgebasesData?.data.knowledge_bases || [];
  const {
    mutateAsync: generateInstruction,
    isPending: isGeneratingInstruction,
    cancelRequest: cancelGenerateInstruction,
  } = useGenerateAgentInstruction();

  const router = useRouter();

  const agentInstruction = configurationPanelOpen.id
    ? selectedNode.id
      ? canvasAgentsPreview?.find(agent => agent.agent_id === selectedNode.id)?.agent_instruction ||
        ''
      : agentState.agent_instruction
    : agentState.agent_instruction;

  const agentLlmId = configurationPanelOpen.id
    ? selectedNode.id
      ? canvasAgentsPreview?.find(agent => agent.agent_id === selectedNode.id)?.llm_id || ''
      : agentState.llm_id
    : agentState.llm_id;

  const agentKnowledgeBaseId = configurationPanelOpen.id
    ? selectedNode.id
      ? canvasAgentsPreview?.find(agent => agent.agent_id === selectedNode.id)?.knowledge_base_id ||
        ''
      : agentState.knowledge_base_id
    : agentState.knowledge_base_id;

  const agentTemperature = configurationPanelOpen.id
    ? selectedNode.id
      ? canvasAgentsPreview?.find(agent => agent.agent_id === selectedNode.id)?.temperature || 0
      : agentState.temperature
    : agentState.temperature;

  const agentRecursiveLimit = configurationPanelOpen.id
    ? selectedNode.id
      ? canvasAgentsPreview?.find(agent => agent.agent_id === selectedNode.id)?.recursive_limit || 0
      : agentState.recursive_limit
    : agentState.recursive_limit;

  const agentName = configurationPanelOpen.id
    ? selectedNode.id
      ? canvasAgentsPreview?.find(agent => agent.agent_id === selectedNode.id)?.agent_name || ''
      : agentState.agent_name
    : agentState.agent_name;
  const agentDescription = configurationPanelOpen.id
    ? selectedNode.id
      ? canvasAgentsPreview?.find(agent => agent.agent_id === selectedNode.id)?.agent_description ||
        ''
      : agentState.agent_description
    : agentState.agent_description;

  const handleGenerateInstruction = async () => {
    if (!agentState?.agent_name || !agentState?.agent_description) {
      toast({
        title: 'Enter both name and description to generate instruction',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await generateInstruction({
        agent_name: agentName || '',
        agent_description: agentDescription || '',
        draft_instruction: agentInstruction || '',
      });
      if (response?.data.generated_instruction) {
        handleInputChange('agent_instruction', response?.data.generated_instruction);
      }
      if (response?.data.draft_instruction) {
        handleInputChange('draft_instruction', response?.data.draft_instruction);
      }
    } catch (error) {
      if ((error as any)?.name === 'AbortError') {
        console.log('Instruction generation cancelled');
      } else {
        toast({
          title: 'Failed to generate instruction. Try again',
          variant: 'destructive',
        });
        console.log('Failed to generate instruction:', error);
      }
    }
  };

  return (
    <div className="max-w-[1000px]">
      <Small className="text-gray-400">Provide your AI Agent with basic instructions.</Small>

      <div className="space-y-6 mt-6">
        <div className="space-y-2">
          <Label>Language Model</Label>
          <Select
            value={agentLlmId || ''}
            onValueChange={value => handleInputChange('llm_id', value)}
            disabled={agentState.is_ideaboxai_template_agent}
          >
            <SelectTrigger className={cn(!agentState?.llm_id && 'text-gray-400')}>
              <SelectValue placeholder="Select a language model" />
            </SelectTrigger>
            <SelectContent className="bg-background-second">
              {llms?.map(llm => (
                <SelectItem key={llm.id} value={llm.id}>
                  {llm.display_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-4">
          <div className="space-y-2 flex-1">
            <Label>Temperature</Label>
            <NumberInput
              className="bg-background-second"
              required={true}
              step={0.1}
              value={agentTemperature}
              onChange={value => handleInputChange('temperature', value)}
            />
          </div>

          <div className="space-y-2 flex-1">
            <Label>Recursive Limit</Label>
            <NumberInput
              className="bg-background-second"
              required={true}
              value={agentRecursiveLimit}
              onChange={value => {
                console.log('here value', value);
                handleInputChange('recursive_limit', value);
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm">Agent Instruction</Label>
          <TextareaWithGenerate
            placeholder="Guide your agent..."
            className="min-h-[100px]"
            value={agentInstruction}
            onChange={e => {
              handleInputChange('agent_instruction', e.target.value);
              handleInputChange('draft_instruction', '');
            }}
            onGenerateClick={handleGenerateInstruction}
            onCancelClick={cancelGenerateInstruction}
            isGenerating={isGeneratingInstruction}
            previousValue={agentState.draft_instruction}
            handleUndo={() => {
              setAgentState({
                ...agentState,
                agent_instruction: agentState.draft_instruction,
                draft_instruction: agentState.agent_instruction,
              });
            }}
          />
        </div>

        <div className="space-y-2">
          <Label>Knowledge Base</Label>
          <MultiSelect
            mode="single"
            options={
              knowledgebases?.map(kb => ({
                label: kb.name,
                value: kb.id,
              })) || []
            }
            defaultValue={agentKnowledgeBaseId ? [agentKnowledgeBaseId] : []}
            value={agentKnowledgeBaseId ? [agentKnowledgeBaseId] : []}
            onValueChange={values => {
              handleInputChange('knowledge_base_id', values[0] ?? '');
            }}
            createOption={{
              label: 'Create New Knowledge Base',
              onCreate: async () => {
                router.push('/dashboard/knowledge-base/new/');
              },
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ConfigurationForm;

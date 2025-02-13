import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AgentConfig, useGetAgent } from "@/hooks/data-fetching/useAgent";
import Image from "next/image";
import { useRouter } from "next/router";
import { Large, Small } from "../ui/typography";

interface AgentProfileProps {
  agentConfig?: Partial<AgentConfig>;
  onConfigChange: (updatedConfig: Partial<AgentConfig>) => void;
}

export default function AgentProfile({ agentConfig, onConfigChange }: AgentProfileProps) {
  const router = useRouter();
  const { data: agentResponse } = useGetAgent(router.query.agent as string);

  const agent = agentResponse?.data;

  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-100 rounded-full border border-gray-200 flex items-center justify-center">
          <Image src={agent?.agent_icon_uri || ""} alt="Agent Icon" width={24} height={24} />
        </div>
        <Large className="light:text-black">{agentConfig?.name}</Large>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-gray-500 text-sm">Language Model</Label>
          {/* <Input value="GPT-4o" readOnly /> */}
          <Small className="light:text-black">{agentConfig?.config?.llms.join(", ")}</Small>
        </div>

        <div className="space-y-2">
          <Label className="text-gray-500 text-sm">Agent Description</Label>
          {agentConfig?.config?.is_ideaboxai_template_agent ? (
            <Small className="light:text-black">{agentConfig?.description}</Small>
          ) : (
            <Textarea
              className="bg-transparent"
              value={agentConfig?.description}
              rows={3}
              onChange={(e) => onConfigChange({ ...agentConfig, description: e.target.value })}
            />
          )}
        </div>

        <div className="space-y-2">
          <Label className="text-gray-500 text-sm">Agent Instruction</Label>
          <Textarea
            className="bg-transparent"
            value={agentConfig?.config?.agent_instruction}
            rows={4}
            onChange={(e) => {
              if (agentConfig?.config) {
                onConfigChange({
                  ...agentConfig,
                  config: { ...agentConfig?.config, agent_instruction: e.target.value }
                });
              }
            }}
          />
        </div>
      </div>

      {/* <div className="flex justify-end gap-2">
        <Button variant="outline">Discard</Button>
        <Button>Save</Button>
      </div> */}
    </div>
  );
}

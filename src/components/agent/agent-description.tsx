import { Skeleton } from "@/components/ui/skeleton";
import { AgentContextState } from "@/contexts/agent-context";
import { Agent } from "@/hooks/data-fetching/useAgent";
import { Avatar } from "@radix-ui/react-avatar";
import AgentSvg from "../../../public/images/agentSvg";
import { Button } from "../ui/button";
import { Large, Small } from "../ui/typography";

interface AgentDescriptionProps {
  agent?: Partial<Agent & AgentContextState>;
  setDefaultMessage: (message: string) => void;
  isLoading?: boolean;
}

const AgentDescription: React.FC<AgentDescriptionProps> = ({ agent, setDefaultMessage, isLoading }) => {
  if (isLoading) {
    return (
      <>
        <div className="border border-gray-300 p-3 rounded-xl gap-3 flex flex-col">
          <div className="flex justify-between items-center">
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-8 w-16" />
          </div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-16 w-full" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-6 w-32" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
            {[1, 2, 3, 4].map((index) => (
              <Skeleton key={index} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="border border-gray-300 p-3 rounded-xl gap-3 flex flex-col">
        <div className="flex justify-between items-center">
          <Avatar className="h-12 w-12 bg-background-second border flex justify-center items-center rounded-full">
            {agent?.agent_profile_pic ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`data:${agent?.agent_profile_pic_type || "image/png"};base64,${agent?.agent_profile_pic}`} alt="Agent avatar" />
            ) : agent?.agent_icon_uri ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={agent.agent_icon_uri} alt="Agent avatar" />
            ) : (
              <AgentSvg />
            )}
          </Avatar>
          <span className="text-gray-400 text-xs text-right">
            Builder
            <br />
            {agent?.created_by_display_name}
          </span>
        </div>
        <Large>{agent?.name}</Large>
        <Small className="text-gray-700">{agent?.description}</Small>
      </div>
      {agent?.sample_prompts?.length ? (
        <div className="space-y-3">
          <Small className="font-medium">You might ask...</Small>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 auto-rows-auto gap-4 w-full">
            {agent?.sample_prompts?.map((promptObj, index) => (
              <Button
                key={index}
                variant="outline"
                className="text-xs text-gray-700 sm:text-sm h-auto whitespace-normal px-2 py-4 bg-gray-50
                 rounded-lg border border-gray-300 text-left items-start flex-grow"
                onClick={() => setDefaultMessage(promptObj.prompt)}
              >
                <Small className="leading-6">{promptObj.prompt}</Small>
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
};

export default AgentDescription;

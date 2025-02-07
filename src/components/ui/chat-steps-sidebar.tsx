import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scrollArea";
import { X } from "lucide-react";

interface ChatStepsSidebarProps {
  agentStepData: {
    name: string;
    output: string;
  };
  setAgentStepData: ({ name, output }: { name: string; output: string }) => void;
}

const ChatStepsSidebar = ({ agentStepData, setAgentStepData }: ChatStepsSidebarProps) => {
  return (
    <div className="border rounded-xl mt-4 overflow-hidden p-3 w-[600px]">
      <div className="flex justify-between items-center mb-3">
        <strong>{agentStepData?.name}</strong>
        <Button
          variant="ghost"
          onClick={() => setAgentStepData({ name: "", output: "" })}
          className="rounded-full h-4 w-4 hover:bg-transparent text-gray-600"
        >
          <X />
        </Button>
      </div>
      <ScrollArea className="h-[calc(100vh-200px)]">
        <div dangerouslySetInnerHTML={{ __html: agentStepData?.output || "" }} />
      </ScrollArea>
    </div>
  );
};

export default ChatStepsSidebar;

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import styles from "../../styles/components/chat-content.module.css";

interface ChatStepsSidebarProps {
  agentStepData: {
    name: string;
    output: string;
  };
  setAgentStepData: ({ name, output }: { name: string; output: string }) => void;
}

const ChatStepsSidebar = ({ agentStepData, setAgentStepData }: ChatStepsSidebarProps) => {
  return (
    <div className="border border-gray-300 text-text rounded-xl mt-4 overflow-y-auto p-2 w-[570px]">
      <div className="flex justify-between mb-3">
        <strong className="break-words overflow-hidden">{agentStepData?.name}</strong>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => setAgentStepData({ name: "", output: "" })}
          className="h-2 w-2 p-2 opacity-70 hover:opacity-100 rounded-sm hover:bg-transparent mt-1 focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <X />
        </Button>
      </div>
      <div className={cn(styles.chatContent)} dangerouslySetInnerHTML={{ __html: agentStepData?.output || "" }} />
    </div>
  );
};

export default ChatStepsSidebar;

import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import styles from "../../styles/ui/chat-content.module.css";

interface ChatStepsSidebarProps {
  agentStepData: {
    name: string;
    output: string;
  };
  setAgentStepData: ({ name, output }: { name: string; output: string }) => void;
}

const ChatStepsSidebar = ({ agentStepData, setAgentStepData }: ChatStepsSidebarProps) => {
  return (
    <div className="border border-gray-300 rounded-xl mt-4 overflow-hidden p-2 w-[570px]">
      <div className="flex justify-between mb-3">
        <strong className="break-words overflow-hidden">{agentStepData?.name}</strong>
        <Button
          variant="ghost"
          onClick={() => setAgentStepData({ name: "", output: "" })}
          className="h-4 w-4 hover:bg-transparent text-gray-600 mt-1"
        >
          <X />
        </Button>
      </div>
      <div
        className={`overflow-y-auto max-h-[748px] ${styles.chatContent}
        scrollbar-thin scrollbar-thumb-rounded-full scrollbar-thumb-gray-300 scrollbar-track-transparent`}
        dangerouslySetInnerHTML={{ __html: agentStepData?.output || "" }}
      />
    </div>
  );
};

export default ChatStepsSidebar;

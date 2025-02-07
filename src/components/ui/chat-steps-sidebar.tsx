import React from 'react';
import { ScrollArea } from "@/components/ui/scrollArea";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface ChatStepsSidebarProps {
  agentStepData: {
    name: string;
    output: string;
  },
  setAgentStepData: ({name, output}: {name: string, output: string}) => void;
}

const ChatStepsSidebar = ({agentStepData, setAgentStepData}: ChatStepsSidebarProps) => {
  return (
    <div className="border rounded-xl mt-4 overflow-hidden p-2" style={{width: "400px"}}>
      <ScrollArea className="h-full">
        <div className="flex justify-between">
          <div>
            <p className="mb-2"><strong>{agentStepData?.name}</strong></p>
            <p dangerouslySetInnerHTML={{__html: agentStepData?.output || ""}}></p>
          </div>
          <Button variant="ghost"
            onClick={() => setAgentStepData({name: "", output: ""})}
            className="rounded-full h-4 w-4 hover:bg-transparent text-gray-600"
          >
            <X/>
          </Button>
        </div>
      </ScrollArea>
    </div>
  );
};

export default ChatStepsSidebar;
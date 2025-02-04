import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ChevronRight, Settings2 } from "lucide-react";
import { Inter } from "next/font/google";
import { useState } from "react";
import AgentSvg from "../../../public/images/agentSvg";
import { Small } from "../ui/typography";
import AgentProfile from "./agent-profile";
import KnowledgeBase from "./knowledge-base";

const inter = Inter({ subsets: ["latin"] });

// interface EditAgentDialogProps {
//   agentName: string;
//   agentDescription: string;
//   agentInstruction: string;
//   languageModel: string;
// }

export function EditAgentDialog() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<"profile" | "knowledge">("profile");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="bg-card">
          <Settings2 size={20} />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent className={`${inter.className} max-w-4xl p-0 gap-0 h-[586px]`}>
        <div className="grid grid-cols-[170px,1fr] h-[586px]">
          {/* Sidebar */}
          <div className="p-3 pt-6 space-y-1 h-[586px] flex flex-col gap-12">
            <div className="flex items-center gap-2 mb-8">
              {/* <div className="w-5 h-5 border rounded" /> */}
              <AgentSvg className="w-5 h-5" />
              <span className="font-semibold">Agent</span>
            </div>
            <div>
              <button
                onClick={() => setActiveSection("profile")}
                className={`w-full text-gray-500 text-left py-2 rounded-md flex items-center gap-1 ${activeSection === "profile" && "text-gray-900"}`}
              >
                <ChevronRight className={`h-4 w-4 ${activeSection !== "profile" && "opacity-0"}`} />
                <Small>Agent Profile</Small>
              </button>
              <button
                onClick={() => setActiveSection("knowledge")}
                className={`w-full text-gray-500 text-left py-2 rounded-md flex items-center gap-1 ${
                  activeSection === "knowledge" && "text-gray-900"
                }`}
              >
                <ChevronRight className={`h-4 w-4 ${activeSection !== "knowledge" && "opacity-0"}`} />
                {/* {activeSection === "knowledge" && <ChevronRight className="h-4 w-4" />} */}
                <Small>Knowledge Base</Small>
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex flex-col h-[586px] bg-white">
            <div className="flex items-center justify-between p-4 shrink-0">
              <h2 className="text-xl font-semibold">Edit Agent</h2>
              {/* <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button> */}
            </div>

            <div className="flex-1 overflow-auto min-h-0">{activeSection === "profile" ? <AgentProfile /> : <KnowledgeBase />}</div>

            <div className="p-4 flex justify-end gap-2 mt-auto shrink-0">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Discard
              </Button>
              <Button className="w-[120px]" onClick={() => setOpen(false)}>
                Save
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

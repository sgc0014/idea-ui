import { Avatar } from "@/components/ui/avatar";
import { AgentStep } from "@/hooks/data-fetching/useConversation";
import { cn } from "@/lib/utils";
import textStyles from "@/styles/components/ui/text.module.css";
import { ArrowUpRight, Check, ChevronDown, ChevronUp, CircleCheckBig, Copy, Download } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import AgentSvg from "../../public/images/agentSvg";
import Loader from "../../src/components/ui/loader";
import styles from "../styles/components/chat-content.module.css";
import scrollStyles from "../styles/components/ui/scrollbar.module.css";
import { Button } from "./ui/button";
import { Tooltip } from "./ui/tooltip";
import { Base, Small } from "./ui/typography";

export type Message = {
  id: string;
  content: string;
  role: "user" | "assistant";
  status?: "thinking" | "error" | "cancelled";
  steps?: AgentStep[];
  image?: string;
  originalMessage?: string;
};

interface ChatMessagesProps {
  messages: Message[];
  onRegenerate?: (message: string) => void;
  setAgentStepData?: ({ name, output }: { name: string; output: string }) => void;
  isPollingEnabled?: boolean;
}

export function ChatMessages({ messages, onRegenerate, setAgentStepData, isPollingEnabled = false }: ChatMessagesProps) {
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const [isExporting, setIsExporting] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const toggleSteps = (messageId: string) => {
    setExpandedSteps((prev) => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  const handleExportTable = async (content: string) => {
    setIsExporting(true);
    const parser = new DOMParser();
    const doc = parser.parseFromString(content, "text/html");
    const tables = doc.getElementsByTagName("table");

    if (tables.length > 0) {
      const csvRows = [];
      const table = tables[0];

      // Get headers
      const headers: any[] = [];
      const headerCells = table.querySelectorAll("th");
      headerCells.forEach((cell: any) => headers.push(`"${cell.textContent.trim()}"`));
      if (headers.length > 0) csvRows.push(headers.join(","));

      // Get data rows
      const rows = table.querySelectorAll("tr");
      rows.forEach((row) => {
        const dataCells = row.querySelectorAll("td");
        if (dataCells.length > 0) {
          const rowData: any[] = [];
          dataCells.forEach((cell: any) => rowData.push(`"${cell.textContent.trim()}"`));
          csvRows.push(rowData.join(","));
        }
      });

      // Create and download CSV file
      const csvContent = csvRows.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "table_data.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setIsExporting(false);
  };

  const handleCopyContent = async (content: string, messageId: string) => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = content;

    // Add border styles to table elements
    const tables = tempDiv.getElementsByTagName("table");
    for (const table of tables) {
      table.style.borderCollapse = "collapse";
      table.style.width = "100%";

      const cells = table.getElementsByTagName("td");
      const headers = table.getElementsByTagName("th");

      [...cells, ...headers].forEach((cell) => {
        cell.style.border = "1px solid black";
        cell.style.padding = "8px";
      });
    }

    const textContent = tempDiv.textContent || tempDiv.innerText || "";
    const htmlContent = tempDiv.innerHTML;

    try {
      // Create a clipboard item with both text and HTML formats
      const clipboardItem = new ClipboardItem({
        "text/plain": new Blob([textContent], { type: "text/plain" }),
        "text/html": new Blob([htmlContent], { type: "text/html" })
      });

      await navigator.clipboard.write([clipboardItem]);
    } catch (err) {
      // Fallback to text-only copy if rich copy fails
      console.log("error while copying", err);
      await navigator.clipboard.writeText(textContent);
    }

    setCopiedMessageId(messageId);
    setTimeout(() => setCopiedMessageId(null), 1000);
  };

  return (
    <div className={cn("flex-1 overflow-x-hidden overflow-y-auto p-0 max-w-[calc(100%-1px)] space-y-6", scrollStyles.scrollbarStyle)}>
      {messages.map((message) => (
        <div key={message.id} className={cn("flex mx-auto w-full", message.role === "user" ? "flex-row-reverse gap-3" : "flex-row")}>
          <div className="flex items-center"></div>
          {message.role === "assistant" ? (
            <>
              <Avatar className="h-10 w-10 bg-transparent border flex justify-center items-center rounded-full">
                <AgentSvg animate={message.status === "thinking"} />
              </Avatar>
            </>
          ) : (
            <Avatar className={cn("h-10 w-10 bg-gray-500")} />
          )}
          <div className={cn("rounded-xl p-4 pt-0 pl-3 flex-1 w-full", message.role === "user" ? "py-3 bg-primary/10" : "pr-10")}>
            {message.role === "assistant" && (
              <>
                {message.status === "thinking" && (
                  <div className={`inline-flex ${textStyles.text_animation} text-center font-medium mt-2 mb-4`}>Thinking...</div>
                )}
                <ChatSteps
                  steps={message.steps}
                  messageId={message.id}
                  expandedSteps={expandedSteps}
                  toggleSteps={toggleSteps}
                  setAgentStepData={setAgentStepData}
                  isPollingEnabled={isPollingEnabled}
                />
              </>
            )}
            {message.image && (
              <div className="mb-2">
                <Image src={message.image} alt="Preview" className="h-20 w-20 object-cover rounded-lg" width={20} height={20} />
              </div>
            )}
            {message.content && (
              <div className="space-y-2 text-text">
                <div className={`text-sm sm:text-base leading-6 ${styles.chatContent}`} dangerouslySetInnerHTML={{ __html: message.content }} />
                {message.role === "assistant" && (
                  <div className="flex items-center gap-2 mt-2">
                    {message.content.includes("<table") && (
                      <Tooltip message={<p>Export table</p>} side="bottom">
                        <Button variant="icon_rounded" size="icon" disabled={isExporting} onClick={() => handleExportTable(message.content)}>
                          {isExporting ? <Loader size={20} /> : <Download className="h-5 w-5" />}
                        </Button>
                      </Tooltip>
                    )}
                    <Tooltip message={<p>Copy</p>} side="bottom">
                      <Button variant="icon_rounded" size="icon" onClick={() => message.content && handleCopyContent(message.content, message.id)}>
                        {copiedMessageId === message.id ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                      </Button>
                    </Tooltip>
                  </div>
                )}
              </div>
            )}

            {message.status === "error" && (
              <div className="space-y-4">
                <div className="text-error text-sm">Hmm...something seems to have gone wrong.</div>
                <div className="text-sm text-gray-500">There was an error generating a response</div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (onRegenerate && message.originalMessage) {
                      onRegenerate(message.originalMessage);
                    }
                  }}
                  disabled={!onRegenerate || !message.originalMessage}
                >
                  Regenerate
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

interface ChatStepsProps {
  steps: Message["steps"];
  messageId: string;
  expandedSteps: Record<string, boolean>;
  toggleSteps: (messageId: string) => void;
  setAgentStepData?: ({ name, output }: { name: string; output: string }) => void;
  isPollingEnabled: boolean;
}

function ChatSteps({ steps, messageId, expandedSteps, toggleSteps, setAgentStepData, isPollingEnabled }: ChatStepsProps) {
  if (!steps || steps.length === 0) return null;

  const lastStep = steps[steps.length - 1];

  const isAllStepsCompleted = isPollingEnabled ? lastStep.done && lastStep.type === "final_message" : true;

  return (
    <div onClick={() => toggleSteps(messageId)} className="mb-4 p-4 w-full rounded-xl border border-gray-20 hover:cursor-pointer">
      <Button variant="ghost" size="sm" className="w-full flex justify-between items-center p-0 h-auto hover:bg-transparent">
        <div className="flex justify-start items-center gap-3">
          {isAllStepsCompleted ? <CircleCheckBig size={20} className="text-success" /> : <Loader size={20} />}
          <Base className="font-medium text-text">Steps {isAllStepsCompleted && `(${steps.length}/${steps.length})`}</Base>
        </div>
        {expandedSteps[messageId] ? <ChevronUp className="h-5 w-5 text-gray-500" /> : <ChevronDown className="h-5 w-5 text-gray-500" />}
      </Button>

      {expandedSteps[messageId] && (
        <div className="mt-3 space-y-3">
          {steps.map((step, index) => {
            const agentStepData = { name: step.step_name, output: step.step_output || "" };

            return (
              <div
                className="flex justify-between mr-4 group"
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  setAgentStepData?.(agentStepData);
                }}
              >
                <Small className="flex items-center gap-2 ml-6 font-normal">
                  {step.done || !isPollingEnabled ? <CircleCheckBig size={14} className="text-success" /> : <Loader size={14} />}
                  <span className="border-b border-transparent group-hover:border-b group-hover:border-text">{step.step_name}</span>
                </Small>
                {step.step_output && <ArrowUpRight size={16} className="text-gray-400 group-hover:text-primary" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

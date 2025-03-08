import { Avatar } from "@/components/ui/avatar";
import { useGetAgent } from "@/hooks/data-fetching/useAgent";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Check, ChevronDown, ChevronUp, CircleCheckBig, Copy, Download } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/router";
import { useState } from "react";
import LogoSvg from "../../public/images/logoSvg";
import styles from "../styles/components/chat-content.module.css";
import textStyles from "@/styles/components/ui/text.module.css";
import { Button } from "./ui/button";
import { Tooltip } from "./ui/tooltip";
import { Base, Small } from "./ui/typography";
import Loader from "../../src/components/ui/loader";
import scrollStyles from "../styles/components/ui/scrollbar.module.css";

export type Message = {
  id: string;
  content: string;
  role: "user" | "assistant";
  status?: "thinking" | "running" | "error" | "cancelled";
  steps?: {
    name: string;
    completed: boolean;
    output?: string;
  }[];
  image?: string;
  originalMessage?: string;
};

interface ChatMessagesProps {
  messages: Message[];
  onRegenerate?: (message: string) => void;
  setAgentStepData?: ({ name, output }: { name: string; output: string }) => void;
}

export function ChatMessages({ messages, onRegenerate, setAgentStepData }: ChatMessagesProps) {
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const [isExporting, setIsExporting] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const router = useRouter();
  const { data: agentResponse } = useGetAgent(router.query.agent as string);

  const agent = agentResponse?.data;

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
    <div className={cn("flex-1 overflow-y-auto p-4 pb-0 space-y-6", scrollStyles.scrollbarStyle)}>
      {messages.map((message) => (
        <div key={message.id} className={cn("flex gap-3 mx-auto justify-start w-full")}>
          <div className="flex items-center"></div>
          {message.role === "assistant" ? (
            <>
              {agent?.agent_icon_uri ? (
                <div className="w-8 h-8 bg-transparent rounded-full border border-gray-200 flex items-center justify-center">
                  <Image src={agent?.agent_icon_uri} alt="Agent Icon" width={32} height={32} />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full overflow-hidden">
                  <LogoSvg width={32} height={32}/>
                </div>
              )}
            </>
          ) : (
            <Avatar className={cn("h-8 w-8 bg-gray-500")}/>
          )}
          <div className={cn("rounded-xl p-4 pt-0 pl-2 flex-1")}>
            {message.role === "assistant" && message.steps && message.steps.length > 0 && (
              <div onClick={() => toggleSteps(message.id)}
                   className="mb-4 p-4 w-full rounded-xl border border-gray-20 hover:cursor-pointer"
              >
                <Button variant="ghost" size="sm" className="w-full flex justify-between items-center p-0 h-auto hover:bg-transparent"
                >
                  <div className="flex justify-start items-center gap-3">
                    <CircleCheckBig size={14} className="text-success" />
                    <Base className="font-medium text-text">
                      Steps ({message.steps.length}/{message.steps.length})
                    </Base>
                  </div>
                  {expandedSteps[message.id]
                    ? <ChevronUp className="h-5 w-5 text-gray-500" />
                    : <ChevronDown className="h-5 w-5 text-gray-500" />
                  }
                </Button>

                {expandedSteps[message.id] && (
                  <div className="mt-3 space-y-3">
                    {message.steps.map((step, index) => {
                      const agentStepData = { name: step.name, output: step.output || "" };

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
                            {step.completed ? (
                              <CircleCheckBig size={14} className="text-success"/>
                            ) : (
                              <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                            )}
                            <span className="border-b border-transparent group-hover:border-b group-hover:border-text">{step.name}</span>
                          </Small>
                          {step.output && <ArrowUpRight size={16} className="text-gray-400 group-hover:text-primary" />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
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
                        <Button
                          variant="icon_rounded"
                          size="icon"
                          disabled={isExporting}
                          onClick={() => handleExportTable(message.content)}
                        >
                          {isExporting ? <Loader size={20} /> : <Download className="h-5 w-5" />}
                        </Button>
                      </Tooltip>
                    )}
                    <Tooltip message={<p>Copy</p>} side="bottom">
                      <Button
                        variant="icon_rounded"
                        size="icon"
                        onClick={() => message.content && handleCopyContent(message.content, message.id)}
                      >
                        {copiedMessageId === message.id ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                      </Button>
                    </Tooltip>
                  </div>
                )}
              </div>
            )}
            {message.status === "thinking" && (
              <div className={`inline-flex ${textStyles.text_animation} text-center font-medium mt-2`}>Thinking...</div>
            )}
            {message.status === "running" && message.steps && (
              <div className="space-y-2">
                <p className="text-sm text-gray-500">Running</p>
                <div className="space-y-1">
                  {message.steps.map((step) => (
                    <div key={step.name} className="flex items-center gap-2 text-sm">
                      {step.completed ? (
                        <Check className="h-4 w-4 text-success" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                      )}
                      {step.name}
                    </div>
                  ))}
                </div>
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

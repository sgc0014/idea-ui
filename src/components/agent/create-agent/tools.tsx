import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tooltip } from "@/components/ui/tooltip";
import { ExtraSmall, Small } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { Database, Globe, HardDrive, Mail, Plus, Search, Settings, X } from "lucide-react";
import { useState } from "react";

const AVAILABLE_TOOLS = [
  {
    id: "kb-search",
    name: "Knowledge Base Search",
    type: "Knowledge Base",
    icon: Database,
    description: "Search through your knowledge base for relevant information"
  },
  {
    id: "web-search",
    name: "Web Search",
    type: "Search Engine",
    icon: Globe,
    description: "Search the web for real-time information and data"
  },
  {
    id: "get-markdown",
    name: "Get Markdown",
    type: "Search Engine",
    icon: Globe,
    description: "Extract and process markdown content from web pages"
  },
  {
    id: "news-search",
    name: "News Search",
    type: "Search Engine",
    icon: Globe,
    description: "Search for latest news articles and updates"
  },
  {
    id: "job-search",
    name: "Job Search",
    type: "Search Engine",
    icon: Globe,
    description: "Search for job listings and career opportunities"
  },
  {
    id: "google-drive",
    name: "Google Drive",
    type: "Drive",
    icon: HardDrive,
    description: "Access and manage files in your Google Drive"
  },
  {
    id: "send-gmail",
    name: "Send Gmail",
    type: "Gmail",
    icon: Mail,
    description: "Send emails through your Gmail account"
  }
];

interface ToolsFormProps {
  onToolSelect?: (toolId: string) => void;
}

const ToolsForm = ({ onToolSelect }: ToolsFormProps) => {
  const [searchValue, setSearchValue] = useState("");
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedToolForSettings, setSelectedToolForSettings] = useState<any>(null);

  const filteredTools = AVAILABLE_TOOLS.filter((tool) => tool.name.toLowerCase().includes(searchValue.toLowerCase()));

  const groupedTools = filteredTools.reduce((acc, tool) => {
    if (!acc[tool.type]) {
      acc[tool.type] = [];
    }
    acc[tool.type].push(tool);
    return acc;
  }, {} as Record<string, typeof AVAILABLE_TOOLS>);

  const handleToolSelect = (toolId: string) => {
    if (!selectedTools.includes(toolId)) {
      setSelectedTools([...selectedTools, toolId]);
      onToolSelect?.(toolId);
    }
  };

  const handleToolRemove = (toolId: string) => {
    setSelectedTools(selectedTools.filter((id) => id !== toolId));
  };

  const getSelectedToolsInfo = () => {
    return selectedTools.map((id) => AVAILABLE_TOOLS.find((tool) => tool.id === id)).filter(Boolean);
  };

  return (
    <>
      <Small className="text-gray-400 mt-4">Add tools to enhance your AI agent.</Small>

      <div className="space-y-4 mt-6 flex flex-col h-[calc(100vh-250px)]">
        <div className="relative space-y-2 flex-shrink-0">
          <label className="text-sm font-medium">Tools ({selectedTools.length}/5)</label>
          {selectedTools.length === 0 ? (
            <Small className="text-gray-400">No tools added</Small>
          ) : (
            <div className="space-y-2">
              {getSelectedToolsInfo().map((tool) => (
                <div key={tool?.id} className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300">
                  <div className="flex items-center gap-2">
                    {tool?.icon && <tool.icon className="h-4 w-4" />}
                    <Small className="font-medium">{tool?.name}</Small>
                  </div>
                  <div className="flex items-center">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7"
                      onClick={() => {
                        setSelectedToolForSettings(tool);
                        setIsSettingsOpen(true);
                      }}
                    >
                      <Settings />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleToolRemove(tool?.id || "")} className="h-7">
                      <X />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative flex-shrink-0">
          <label className="text-sm font-medium">Add Tools</label>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-600" />
            <Input
              type="search"
              placeholder="Search for Tools"
              className="pl-11 rounded-full bg-white dark:bg-background placeholder:text-sm"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-y-auto flex-1 space-y-6 min-h-0">
          {Object.entries(groupedTools).map(([type, tools]) => (
            <div key={type} className="space-y-2">
              <ExtraSmall className="text-gray-500 font-medium">{type}</ExtraSmall>
              {tools.map((tool) => {
                const isDisabled = selectedTools.includes(tool.id) || selectedTools.length >= 5;
                return (
                  <div key={tool.id} className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300">
                    <div className="flex items-center gap-2">
                      <tool.icon className="h-4 w-4" />
                      <Small className="font-medium">{tool.name}</Small>
                    </div>
                    <Tooltip message={<p>Maximum 5 tools allowed</p>} render={selectedTools.length >= 5 && !selectedTools.includes(tool.id)}>
                      <Button
                        asChild
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          if (!isDisabled) {
                            handleToolSelect(tool.id);
                          }
                        }}
                        className={cn("rounded-full gap-2 py-1 h-7 cursor-pointer", isDisabled && "cursor-not-allowed opacity-50")}
                        disabled={isDisabled}
                      >
                        {selectedTools.includes(tool.id) ? (
                          <ExtraSmall className="font-medium text-gray-900">Added</ExtraSmall>
                        ) : (
                          <div className="flex items-center">
                            <Plus className="font-medium text-gray-900 h-4 w-4" />
                            <ExtraSmall className="font-medium text-gray-900">Add</ExtraSmall>
                          </div>
                        )}
                      </Button>
                    </Tooltip>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <Sheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <SheetContent className="max-w-[500px] flex flex-col h-full px-2">
          <SheetHeader className="px-2 space-y-2">
            <div className="flex items-center gap-2">
              <div className="bg-gray-200 p-1 rounded-full">
                {selectedToolForSettings?.icon && <selectedToolForSettings.icon className="h-3 w-3" />}
              </div>
              <SheetTitle>{selectedToolForSettings?.name}</SheetTitle>
            </div>
            <Small className="text-gray-500">{selectedToolForSettings?.description}</Small>
          </SheetHeader>
          <div className="space-y-6 flex-1 overflow-y-auto px-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tavily API Key</label>
              <Input type="text" placeholder="Type something..." className="bg-transparent" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Search Query</label>
              <Input type="text" placeholder="Type something..." className="bg-transparent" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Search Depth</label>
              <Input type="text" placeholder="Type something..." className="bg-transparent" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Search Topic</label>
              <Input type="text" placeholder="Type something..." className="bg-transparent" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Max Results</label>
              <Input type="number" placeholder="0" className="bg-transparent" />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Include Images</label>
              <Switch />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Include Answer</label>
              <Switch />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 mt-8 pt-4 border-t sticky bottom-0 bg-background">
            <Button variant="outline" onClick={() => setIsSettingsOpen(false)}>
              Cancel
            </Button>
            <Button>Save</Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default ToolsForm;

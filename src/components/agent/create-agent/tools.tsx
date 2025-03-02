import { Button } from "@/components/ui/button";
import CustomDrawer from "@/components/ui/custom-drawer";
import { Input } from "@/components/ui/input";
import InputWithLabel from "@/components/ui/input-with-label";
import { Tooltip } from "@/components/ui/tooltip";
import {ExtraSmall, Large, Small} from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { Database, Globe, HardDrive, Mail, Plus, Search, Settings, X } from "lucide-react";
import { useState } from "react";
import toolsConfig from "./tools-config.json";
import {Label} from "@/components/ui/label";

type IconType = typeof Database | typeof Globe | typeof HardDrive | typeof Mail;

type Tool = {
  id: string;
  name: string;
  type: string;
  icon: string;
  description?: string;
  configs?: any[];
};

const iconMap: Record<string, IconType> = {
  Database,
  Globe,
  HardDrive,
  Mail
};

const AVAILABLE_TOOLS = toolsConfig.tools.map((tool: Tool) => ({
  ...tool,
  icon: iconMap[tool.icon]
}));

interface ToolsFormProps {
  onToolSelect?: (toolId: string) => void;
}

const ToolsForm = ({ onToolSelect }: ToolsFormProps) => {
  const [searchValue, setSearchValue] = useState("");
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedToolForSettings, setSelectedToolForSettings] = useState<any>(null);
  const [toolConfigs, setToolConfigs] = useState<Record<string, Record<string, any>>>({});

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
    const updatedConfigs = { ...toolConfigs };
    delete updatedConfigs[toolId];
    setToolConfigs(updatedConfigs);
  };

  const handleConfigChange = (configId: string, value: any) => {
    if (selectedToolForSettings) {
      setToolConfigs((prev) => ({
        ...prev,
        [selectedToolForSettings.id]: {
          ...prev[selectedToolForSettings.id],
          [configId]: value
        }
      }));
    }
  };

  const handleSave = () => {
    if (selectedToolForSettings) {
      console.log({
        toolId: selectedToolForSettings.id,
        configs: toolConfigs[selectedToolForSettings.id] || {}
      });
      setIsSettingsOpen(false);
    }
  };

  const getSelectedToolsInfo = () => {
    return selectedTools.map((id) => AVAILABLE_TOOLS.find((tool) => tool.id === id)).filter(Boolean);
  };

  return (
    <div>
      <Small className="text-gray-400 mt-4">Add tools to enhance your AI agent.</Small>

      <div className="space-y-4 mt-6 flex flex-col h-[calc(100vh-250px)]">
        <div className="relative space-y-2 flex-shrink-0">
          <Label>Tools ({selectedTools.length}/5)</Label>
          {selectedTools.length === 0 ? (
            <Small className="text-gray-400">No tools added</Small>
          ) : (
            <div className="space-y-2">
              {getSelectedToolsInfo().map((tool) => (
                <div key={tool?.id} className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300 bg-background-second">
                  <div className="flex items-center gap-2">
                    {tool?.icon && <tool.icon className="h-4 w-4 text-text" />}
                    <Small className="font-mediumt">{tool?.name}</Small>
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
          <Label>Add Tools</Label>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-500" />
            <Input
              type="search"
              placeholder="Search for Tools"
              className="pl-11 rounded-full bg-background-second placeholder:text-sm"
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
                  <div key={tool.id} className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300 bg-background-second">
                    <div className="flex items-center gap-2">
                      <tool.icon className="h-4 w-4 text-text" />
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
                          <ExtraSmall className="text-text">Added</ExtraSmall>
                        ) : (
                          <div className="flex items-center">
                            <Plus className="font-medium text-text h-4 w-4" />
                            <ExtraSmall className="text-text">Add</ExtraSmall>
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

      <CustomDrawer isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)}>
        <div className="flex flex-col h-full">
          <div className="px-6 py-4 border-b">
            <div className="flex items-center gap-2">
              <div className="bg-gray-300 p-1 rounded-full">
                {selectedToolForSettings?.icon && <selectedToolForSettings.icon className="h-3 w-3" />}
              </div>
              <Large>{selectedToolForSettings?.name}</Large>
            </div>
            <Small className="text-gray-500 mt-1">{selectedToolForSettings?.description}</Small>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {selectedToolForSettings?.configs.map((config: any) => (
              <InputWithLabel
                className="bg-background-first"
                key={config.id}
                label={config.label}
                type={config.type}
                isRequired={config.is_required === "true"}
                tooltip={config.tooltip}
                pattern={config.regex_validation}
                options={config.options}
                value={toolConfigs[selectedToolForSettings.id]?.[config.id]}
                onChange={(value) => handleConfigChange(config.id, value)}
              />
            ))}
          </div>

          <div className="p-6 py-4 border-t mt-auto">
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setIsSettingsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>Save</Button>
            </div>
          </div>
        </div>
      </CustomDrawer>
    </div>
  );
};

export default ToolsForm;

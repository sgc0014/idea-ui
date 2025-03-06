import { Button } from "@/components/ui/button";
import CustomDrawer from "@/components/ui/custom-drawer";
import InputWithLabel from "@/components/ui/input-with-label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip } from "@/components/ui/tooltip";
import { ExtraSmall, Small } from "@/components/ui/typography";
import scrollStyles from "@/styles/components/ui/scrollbar.module.css";

import { Label } from "@/components/ui/label";

import { useAgent } from "@/contexts/agent-context";
import { MainResponse } from "@/hooks/data-fetching/types";
import { SavedTool } from "@/hooks/data-fetching/useAgent";
import { Tool, ToolConfig, ToolManifest, useGetTools } from "@/hooks/data-fetching/useAgentMeta";
import { get } from "@/lib/http-client";
import queryClient from "@/lib/query-client";
import { cn } from "@/lib/utils";
import { Plus, Settings, X } from "lucide-react";

import SearchComponent from "@/components/ui/search-component";

import { toast } from "@/hooks/use-toast";
import Image from "next/image";
import { useEffect, useState } from "react";

const ToolsForm = () => {
  const { agentState, setAgentState } = useAgent();
  const [searchValue, setSearchValue] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedToolForSettings, setSelectedToolForSettings] = useState<Tool | null>(null);
  const [toolConfigs, setToolConfigs] = useState<SavedTool[]>([]);
  const [toolManifests, setToolManifests] = useState<Record<string, ToolConfig[]>>({});

  const { data: availableToolsData, isLoading: isToolsLoading } = useGetTools();

  const availableTools = availableToolsData?.data.tools;

  useEffect(() => {
    if (availableTools?.length) {
      availableTools.forEach((tool) => {
        if (tool.is_config_required) {
          queryClient.fetchQuery({
            queryKey: ["toolManifest", tool.id],
            queryFn: () =>
              get(`/agent/tool/${tool.id}`).then((response: unknown) => {
                const toolManifest = (response as MainResponse<ToolManifest> | undefined)?.data?.tool_manifest?.configs || [];

                setToolManifests((prev) => ({
                  ...prev,
                  [tool.id]: toolManifest
                }));

                const agentToolConfigs = agentState.tools?.find((t) => t.tool_id === tool.id)?.configs || [];
                setToolConfigs((prev) => [
                  ...prev,
                  {
                    tool_id: tool.id,
                    configs: agentToolConfigs.length
                      ? agentToolConfigs
                      : toolManifest?.map((config) => ({
                          key: config.id,
                          value: ""
                        })) || []
                  }
                ]);
              })
          });
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableTools]);

  const filteredTools = availableTools?.filter((tool) => tool.name.toLowerCase().includes(searchValue.toLowerCase()));

  const groupedTools =
    filteredTools?.reduce((acc, tool) => {
      if (!acc[tool.tool_group]) {
        acc[tool.tool_group] = [];
      }
      acc[tool.tool_group].push(tool);
      return acc;
    }, {} as Record<string, typeof filteredTools>) || {};

  const handleToolSelect = (selectedTool: Tool) => {
    const tool = agentState.tools?.find((tool) => tool.tool_id === selectedTool.id);
    if (!tool?.tool_id) {
      setAgentState({
        ...agentState,
        tools: [
          ...(agentState.tools || []),
          {
            tool_id: selectedTool.id,
            configs: []
          }
        ]
      });
    }
  };

  const handleToolRemove = (toolId: string) => {
    setAgentState({
      ...agentState,
      tools: agentState.tools?.filter((tool) => tool.tool_id !== toolId) || []
    });
  };

  const handleConfigChange = (configId: string, value: any) => {
    if (selectedToolForSettings) {
      const updatedConfigs = toolConfigs.map((tool) => {
        if (tool.tool_id === selectedToolForSettings.id) {
          return {
            ...tool,
            configs: tool.configs.map((config) => {
              if (config.key === configId) {
                return {
                  ...config,
                  value
                };
              }
              return config;
            })
          };
        }
        return tool;
      });
      setToolConfigs(updatedConfigs);
    }
  };

  const handleSave = () => {
    if (selectedToolForSettings) {
      const configValues = toolConfigs.find((tool) => tool.tool_id === selectedToolForSettings.id)?.configs || [];
      const manifest = toolManifests[selectedToolForSettings.id] || [];

      const missingRequiredFields = manifest
        .filter((config) => config.is_required === "true")
        .filter((config) => {
          const configValue = configValues.find((cv) => cv.key === config.id);
          return !configValue?.value;
        });

      if (missingRequiredFields.length > 0) {
        toast({
          title: "Required fields missing",
          description: `Please fill in all required fields: ${missingRequiredFields.map((f) => f.label).join(", ")}`,
          variant: "destructive"
        });
        return;
      }

      const updatedTools = agentState.tools?.map((tool) => {
        if (tool.tool_id === selectedToolForSettings.id) {
          return {
            ...tool,
            configs: toolConfigs.find((t) => t.tool_id === tool.tool_id)?.configs || []
          };
        }
        return tool;
      });

      setAgentState({
        ...agentState,
        tools: updatedTools
      });
      setIsSettingsOpen(false);
    }
  };

  const handleClose = () => {
    setToolConfigs((prev) =>
      prev.map((tool) => ({
        ...tool,
        configs: agentState.tools?.find((t) => t.tool_id === tool.tool_id)?.configs || tool.configs
      }))
    );
    setSelectedToolForSettings(null);
    setIsSettingsOpen(false);
  };

  const getSelectedToolsInfo = () => {
    return (agentState.tools || []).map((tool) => availableTools?.find((t) => t.id === tool.tool_id)).filter(Boolean);
  };

  return (
    <div>
      <Small className="text-gray-400 mt-4">Add tools to enhance your AI agent.</Small>

      <div className="space-y-4 mt-6 flex flex-col h-[calc(100vh-250px)]">
        <div className="relative space-y-2 flex-shrink-0">
          <Label>Tools ({agentState.tools?.length || 0}/5)</Label>
          {!agentState.tools?.length ? (
            <Small className="text-gray-400">No tools added</Small>
          ) : (
            <div className="space-y-2">
              {isToolsLoading ? (
                <SelectedToolsSkeleton itemsCount={agentState.tools?.length} />
              ) : (
                getSelectedToolsInfo().map((tool) => (
                  <div key={tool?.id} className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300 bg-background-second">
                    <div className="flex items-center gap-2">
                      {/* {tool?.icon && <tool.icon className="h-4 w-4" />} */}
                      <Image src={tool?.tool_icon_uri || ""} alt="Tool Icon" width={24} height={24} />
                      <Small className="font-medium">{tool?.name}</Small>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="icon_ghost"
                        className="h-7 w-7"
                        onClick={() => {
                          setSelectedToolForSettings(tool || null);
                          setIsSettingsOpen(true);
                        }}
                        disabled={!tool?.is_config_required}
                      >
                        <Settings />
                      </Button>
                      <Button variant="icon_ghost" onClick={() => handleToolRemove(tool?.id || "")} className="h-7 w-7">
                        <X />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="relative flex-shrink-0">
          <Label>Add Tools</Label>
          <SearchComponent
            className="mt-2"
            inputClassName="bg-background-second"
            placeholder="Search for Tools"
            value={searchValue}
            onChange={setSearchValue}
          />
        </div>

        <div className={cn("overflow-y-auto flex-1 space-y-6 min-h-0", scrollStyles.scrollbarStyle)}>
          {isToolsLoading ? (
            <ToolsSkeleton />
          ) : (
            Object.entries(groupedTools).map(([type, tools]) => (
              <div key={type} className="space-y-2">
                <ExtraSmall className="text-gray-500 font-medium">{type}</ExtraSmall>
                {tools.map((tool) => {
                  const isToolAdded = !!agentState.tools?.find((t) => t.tool_id === tool.id)?.tool_id;
                  const isDisabled = isToolAdded || (agentState.tools?.length || 0) >= 5;
                  return (
                    <div key={tool.id} className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300 bg-background-second">
                      <div className="flex items-center gap-2">
                        {/* <tool.icon className="h-4 w-4" /> */}
                        <Image src={tool?.tool_icon_uri || ""} alt="Tool Icon" width={24} height={24} />
                        <Small className="font-medium">{tool.name}</Small>
                      </div>
                      <Tooltip message={<p>Maximum 5 tools allowed</p>} render={(agentState.tools?.length || 0) >= 5 && !isToolAdded}>
                        <Button
                          asChild
                          variant="icon_ghost"
                          onClick={() => {
                            if (!isDisabled) {
                              handleToolSelect(tool);
                            }
                          }}
                          className={cn("cursor-pointer bg-transparent h-7 w-7", isDisabled && "cursor-not-allowed opacity-50")}
                          disabled={isDisabled}
                        >
                          <div className="flex items-center">
                            <Plus className="font-medium text-text h-7 w-7" />
                          </div>
                          {/* {isToolAdded ? (
                            <ExtraSmall className="text-text">Added</ExtraSmall>
                          ) : (
                            <div className="flex items-center">
                              <Plus className="font-medium text-text h-6 w-6" />
                              <ExtraSmall className="text-text">Add</ExtraSmall>
                            </div>
                          )} */}
                        </Button>
                      </Tooltip>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>

      <ConfigDrawer
        isOpen={isSettingsOpen}
        onClose={handleClose}
        selectedTool={selectedToolForSettings}
        onConfigChange={handleConfigChange}
        onSave={handleSave}
        toolConfigs={toolConfigs}
        toolManifest={selectedToolForSettings ? toolManifests[selectedToolForSettings.id] : undefined}
      />
    </div>
  );
};

interface ConfigDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTool: Tool | null;
  toolConfigs: SavedTool[];
  onConfigChange: (configId: string, value: any) => void;
  onSave: () => void;
  toolManifest?: ToolConfig[];
}

function ConfigDrawer({ isOpen, onClose, selectedTool, toolConfigs, onConfigChange, onSave, toolManifest }: ConfigDrawerProps) {
  const configValues = toolConfigs.find((tool) => tool.tool_id === selectedTool?.id)?.configs || [];

  return (
    <CustomDrawer isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col h-full">
        <div className="px-6 py-4 border-b">
          <div className="flex items-center gap-2">
            <div className="bg-gray-200 p-1 rounded-full">
              <Image src={selectedTool?.tool_icon_uri || ""} alt="Tool Icon" width={24} height={24} />
            </div>
            <h2 className="text-lg font-semibold">{selectedTool?.name}</h2>
          </div>
          <Small className="text-gray-500 mt-1">{selectedTool?.description}</Small>
        </div>

        <div className={cn("flex-1 overflow-y-auto p-6 space-y-6", scrollStyles.scrollbarStyle)}>
          {configValues?.map((configValue) => {
            // get the selected value for the config
            const config = toolManifest?.find((c) => c.id === configValue.key);
            if (config) {
              return (
                <InputWithLabel
                  key={config.id}
                  label={config.label}
                  type={config.type}
                  isRequired={config.is_required === "true"}
                  tooltip={config.tooltip}
                  pattern={config.regex_validation}
                  options={config.options}
                  onChange={(value) => onConfigChange(config.id, value)}
                  value={configValue.value}
                />
              );
            }
          })}
        </div>

        <div className="p-6 py-4 border-t mt-auto">
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={onSave}>Save</Button>
          </div>
        </div>
      </div>
    </CustomDrawer>
  );
}

const SelectedToolsSkeleton = ({ itemsCount = 2 }: { itemsCount?: number }) => {
  return (
    <div className="space-y-4">
      {Array.from({ length: itemsCount }).map((_, itemIndex) => (
        <div key={itemIndex} className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-7 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
};

const ToolsSkeleton = () => {
  return (
    <div className="space-y-6">
      {Array.from({ length: 2 }).map((_, groupIndex) => (
        <div key={groupIndex} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          {Array.from({ length: 3 }).map((_, itemIndex) => (
            <div key={itemIndex} className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="h-7 w-16 rounded-full" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default ToolsForm;

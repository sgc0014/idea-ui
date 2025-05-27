import { Button } from '@/components/ui/button';
import CustomDrawer from '@/components/ui/custom-drawer';
import InputWithLabel from '@/components/ui/input-with-label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip } from '@/components/ui/tooltip';
import { ExtraSmall, Small } from '@/components/ui/typography';
import scrollStyles from '@/styles/components/ui/scrollbar.module.css';

import { Label } from '@/components/ui/label';

import { AgentContextState, useAgent } from '@/contexts/agent-context';
import { MainResponse } from '@/hooks/data-fetching/types';
import { SavedTool } from '@/hooks/data-fetching/useAgent';
import { Tool, ToolConfig, ToolManifest, useGetTools } from '@/hooks/data-fetching/useAgentMeta';
import { get } from '@/lib/http-client';
import queryClient from '@/lib/query-client';
import { cn } from '@/lib/utils';
import { Plus, Settings, TriangleAlert, X } from 'lucide-react';

import SearchComponent from '@/components/ui/search-component';

import { toast } from '@/hooks/use-toast';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useState } from 'react';

const ToolsForm = ({ isCanvasAgent }: { isCanvasAgent?: boolean }) => {
  const {
    agentState,
    setAgentState,
    canvasAgentsPreview,
    setCanvasAgentsPreview,
    configurationPanelOpen,
  } = useAgent();

  const { data: availableToolsData, isLoading: isToolsLoading } = useGetTools();

  const availableTools = useMemo(() => availableToolsData?.data.tools ?? [], [availableToolsData]);
  const existingPreviewAgent = useMemo(() => {
    if (!isCanvasAgent || !canvasAgentsPreview) return null;
    return canvasAgentsPreview.find(agent => agent.agent_id === configurationPanelOpen.id);
  }, [isCanvasAgent, canvasAgentsPreview, configurationPanelOpen?.id]);

  const toolsList = useMemo(() => {
    return isCanvasAgent ? existingPreviewAgent?.tools || [] : agentState.tools || [];
  }, [isCanvasAgent, existingPreviewAgent?.tools, agentState?.tools]);

  const [searchValue, setSearchValue] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedToolForSettings, setSelectedToolForSettings] = useState<Tool | null>(null);
  const [toolConfigs, setToolConfigs] = useState<SavedTool[]>([]);
  const [toolManifests, setToolManifests] = useState<Record<string, ToolConfig[]>>({});

  const handleClose = useCallback(() => {
    if (selectedToolForSettings) {
      // Revert config changes to the last saved state from agent
      const savedTool = toolsList?.find(t => t.tool_id === selectedToolForSettings.id);
      if (savedTool?.configs?.length) {
        setToolConfigs(prev =>
          prev.map(tool => {
            if (tool.tool_id === selectedToolForSettings.id) {
              return {
                ...tool,
                configs:
                  savedTool.configs || tool.configs.map(config => ({ ...config, value: '' })),
              };
            }
            return tool;
          })
        );
      }
    }
    setSelectedToolForSettings(null);
    setIsSettingsOpen(false);
  }, [
    selectedToolForSettings,
    toolsList,
    setToolConfigs,
    setSelectedToolForSettings,
    setIsSettingsOpen,
  ]);

  // Reset tool settings when parent drawer closes
  useEffect(() => {
    if (!configurationPanelOpen.id) {
      handleClose();
    }
  }, [configurationPanelOpen.id, handleClose]);

  // Sync tool configs when agent or tools change
  useEffect(() => {
    if (toolsList?.length) {
      setToolConfigs(prev => {
        const updatedConfigs = [...prev];

        toolsList.forEach(agentTool => {
          const existingConfigIndex = updatedConfigs.findIndex(
            config => config.tool_id === agentTool.tool_id
          );

          if (existingConfigIndex !== -1) {
            // Only update if agent has newer/different configs, preserve existing state otherwise
            if (agentTool.configs?.length) {
              updatedConfigs[existingConfigIndex] = {
                ...updatedConfigs[existingConfigIndex],
                configs: agentTool.configs,
              };
            }
            // If no agent configs but we have existing state configs, keep the existing ones
          } else if (agentTool.configs?.length) {
            // Add new config only if agent has saved values
            updatedConfigs.push({
              tool_id: agentTool.tool_id,
              configs: agentTool.configs,
            });
          }
        });

        // Remove configs for tools that are no longer in the agent
        const filteredConfigs = updatedConfigs.filter(config =>
          toolsList.some(tool => tool.tool_id === config.tool_id)
        );

        return filteredConfigs;
      });
    } else {
      // If no tools in agent, clear configs for this agent's tools only
      const currentAgentId = configurationPanelOpen.id;
      if (currentAgentId) {
        setToolConfigs(prev =>
          prev.filter(config => {
            // Keep configs that don't belong to current agent's tools
            const isCurrentAgentTool = isCanvasAgent
              ? canvasAgentsPreview
                  ?.find(agent => agent.agent_id === currentAgentId)
                  ?.tools?.some(tool => tool.tool_id === config.tool_id)
              : agentState.tools?.some(tool => tool.tool_id === config.tool_id);
            return !isCurrentAgentTool;
          })
        );
      }
    }
  }, [toolsList, configurationPanelOpen.id, agentState.tools, isCanvasAgent, canvasAgentsPreview]);

  const selectedToolList = useMemo(() => {
    return toolsList.map(tool => availableTools.find(t => t.id === tool.tool_id)).filter(Boolean);
  }, [toolsList, availableTools]);

  // Load tool manifests for all configurable tools
  useEffect(() => {
    if (availableTools?.length) {
      availableTools.forEach(tool => {
        if (tool.is_config_required && !toolManifests[tool.id]) {
          queryClient.fetchQuery({
            queryKey: ['toolManifest', tool.id],
            queryFn: () =>
              get(`/agent/tool/${tool.id}`).then((response: unknown) => {
                const toolManifest =
                  (response as MainResponse<ToolManifest> | undefined)?.data?.tool_manifest
                    ?.configs || [];

                setToolManifests(prev => ({
                  ...prev,
                  [tool.id]: toolManifest,
                }));

                return toolManifest;
              }),
          });
        }
      });
    }
  }, [availableTools, toolManifests]);

  // Initialize tool configs when tools are added to agent
  useEffect(() => {
    if (toolsList?.length && Object.keys(toolManifests).length > 0) {
      toolsList.forEach(agentTool => {
        const tool = availableTools.find(t => t.id === agentTool.tool_id);
        if (tool?.is_config_required && !toolConfigs.some(config => config.tool_id === tool.id)) {
          const manifest = toolManifests[tool.id];
          if (manifest) {
            setToolConfigs(prev => {
              const existingConfigIndex = prev.findIndex(config => config.tool_id === tool.id);

              const newConfig = {
                tool_id: tool.id,
                configs: agentTool.configs?.length
                  ? agentTool.configs
                  : manifest.map(config => ({
                      key: config.id,
                      value: '',
                    })),
              };

              if (existingConfigIndex !== -1) {
                return prev.map((config, index) =>
                  index === existingConfigIndex ? newConfig : config
                );
              } else {
                return [...prev, newConfig];
              }
            });
          }
        }
      });
    }
  }, [toolsList, toolManifests, availableTools, toolConfigs]);

  const filteredTools = availableTools?.filter(tool =>
    tool.name.toLowerCase().includes(searchValue.toLowerCase())
  );

  const groupedTools =
    filteredTools?.reduce((acc, tool) => {
      if (!acc[tool.tool_group]) {
        acc[tool.tool_group] = [];
      }
      acc[tool.tool_group].push(tool);
      return acc;
    }, {} as Record<string, typeof filteredTools>) || {};

  const handleToolSelect = (selectedTool: Tool) => {
    const selectedToolId = selectedTool.id;
    const newTool = { tool_id: selectedToolId, configs: [] };

    const toolExistsInAgent = toolsList?.some(tool => tool.tool_id === selectedToolId);
    if (toolExistsInAgent) return;

    if (isCanvasAgent) {
      const targetAgentId = configurationPanelOpen.id;

      const agentInPreview = canvasAgentsPreview?.find(agent => agent.agent_id === targetAgentId);
      const toolExistsInPreview = agentInPreview?.tools?.some(
        tool => tool.tool_id === selectedToolId
      );

      if (toolExistsInPreview) return;

      setCanvasAgentsPreview(prev => {
        const agentAlreadyInPreview = prev.some(agent => agent.agent_id === targetAgentId);

        if (agentAlreadyInPreview) {
          return prev.map(agent =>
            agent.agent_id === targetAgentId
              ? {
                  ...agent,
                  tools: [...(agent.tools || []), newTool],
                }
              : agent
          );
        }

        return [
          ...prev,
          {
            agent_id: targetAgentId,
            tools: [
              ...(toolsList || []),
              {
                tool_id: selectedTool.id,
                configs: [],
              },
            ],
          } as any,
        ];
      });
    } else {
      setAgentState((prev: AgentContextState) => ({
        ...prev,
        tools: [...(prev.tools || []), newTool],
      }));
    }

    // Initialize tool config for the newly added tool
    if (selectedTool.is_config_required && toolManifests[selectedToolId]) {
      const manifest = toolManifests[selectedToolId];
      setToolConfigs(prev => {
        const existingConfigIndex = prev.findIndex(config => config.tool_id === selectedToolId);
        const newConfig = {
          tool_id: selectedToolId,
          configs: manifest.map(config => ({
            key: config.id,
            value: '',
          })),
        };

        if (existingConfigIndex !== -1) {
          return prev.map((config, index) => (index === existingConfigIndex ? newConfig : config));
        } else {
          return [...prev, newConfig];
        }
      });
    }
  };

  const handleToolRemove = (toolId: string) => {
    if (isCanvasAgent) {
      setCanvasAgentsPreview(prev => {
        if (existingPreviewAgent) {
          return prev.map(agent => {
            if (agent.agent_id === configurationPanelOpen.id) {
              return {
                ...agent,
                tools: agent.tools?.filter(tool => tool.tool_id !== toolId),
              };
            }
            return agent;
          });
        } else {
          return prev;
        }
      });
    }
    setAgentState((prev: AgentContextState) => {
      return {
        ...prev,
        tools: prev.tools?.filter(tool => tool.tool_id !== toolId) || [],
      };
    });

    // Remove the tool configs for the removed tool
    setToolConfigs(prev => prev.filter(tool => tool.tool_id !== toolId));

    if (selectedToolForSettings?.id === toolId) {
      setSelectedToolForSettings(null);
      setIsSettingsOpen(false);
    }
  };

  const handleConfigChange = (configId: string, value: any) => {
    if (selectedToolForSettings) {
      setToolConfigs(prev => {
        const existingToolIndex = prev.findIndex(
          tool => tool.tool_id === selectedToolForSettings.id
        );

        if (existingToolIndex !== -1) {
          // Update existing tool config
          return prev.map((tool, index) => {
            if (index === existingToolIndex) {
              return {
                ...tool,
                configs: tool.configs.map(config => {
                  if (config.key === configId) {
                    return { ...config, value };
                  }
                  return config;
                }),
              };
            }
            return tool;
          });
        } else {
          // Create new tool config if it doesn't exist
          const manifest = toolManifests[selectedToolForSettings.id];
          if (manifest) {
            const newToolConfig = {
              tool_id: selectedToolForSettings.id,
              configs: manifest.map(config => ({
                key: config.id,
                value: config.id === configId ? value : '',
              })),
            };
            return [...prev, newToolConfig];
          }
          return prev;
        }
      });
    }
  };

  const handleSave = () => {
    if (!selectedToolForSettings) return;

    const configValues =
      toolConfigs.find(tool => tool.tool_id === selectedToolForSettings.id)?.configs || [];
    const manifest = toolManifests[selectedToolForSettings.id] || [];

    const missingRequiredFields = manifest
      .filter(config => config.is_required === 'true')
      .filter(config => {
        const configValue = configValues.find(cv => cv.key === config.id);
        return !configValue?.value;
      });

    if (missingRequiredFields.length > 0) {
      toast({
        title: 'Required fields missing',
        description: `Please fill in all required fields: ${missingRequiredFields
          .map(f => f.label)
          .join(', ')}`,
        variant: 'destructive',
      });
      return;
    }

    const updatedTool = {
      tool_id: selectedToolForSettings.id,
      configs: configValues,
    };

    // Update both agent state and canvas preview to ensure persistence
    if (isCanvasAgent) {
      setCanvasAgentsPreview(prev => {
        return prev.map(agent => {
          if (agent.agent_id === configurationPanelOpen.id) {
            return {
              ...agent,
              tools:
                agent.tools?.map(tool =>
                  tool.tool_id === updatedTool.tool_id ? updatedTool : tool
                ) || [],
            };
          }
          return agent;
        });
      });
    } else {
      setAgentState((prev: AgentContextState) => ({
        ...prev,
        tools:
          prev.tools?.map((tool: SavedTool) =>
            tool.tool_id === updatedTool.tool_id ? updatedTool : tool
          ) || [],
      }));
    }

    // Also ensure the local toolConfigs state is updated
    setToolConfigs(prev =>
      prev.map(tool =>
        tool.tool_id === selectedToolForSettings.id ? { ...tool, configs: configValues } : tool
      )
    );

    setIsSettingsOpen(false);
  };

  return (
    <div>
      <Small className="text-gray-400">Add tools to enhance your AI agent.</Small>

      <div
        className={cn(
          'space-y-4 mt-6 flex flex-col h-[calc(100vh-250px)]',
          !isCanvasAgent && 'lg:flex-row lg:space-y-0 lg:space-x-6'
        )}
      >
        <div className={cn('relative space-y-2 flex-shrink-0', !isCanvasAgent && 'lg:w-1/2')}>
          <Label>Tools ({selectedToolList?.length || 0}/5)</Label>
          {!toolsList?.length ? (
            <Small className="text-gray-400">No tools added</Small>
          ) : (
            <div
              className={cn(
                'space-y-2',
                !isCanvasAgent && 'lg:max-h-[calc(100vh-300px)] lg:overflow-y-auto'
              )}
            >
              {isToolsLoading ? (
                <SelectedToolsSkeleton itemsCount={toolsList?.length} />
              ) : (
                selectedToolList.map(tool => {
                  const agentToolConfigs = toolsList?.find(t => t.tool_id === tool?.id)?.configs;
                  return (
                    <div
                      key={tool?.id}
                      className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-200 bg-background"
                    >
                      <div className="flex items-center gap-2">
                        <Image
                          src={tool?.tool_icon_uri || ''}
                          alt="Tool Icon"
                          width={24}
                          height={24}
                        />
                        <Small className="font-medium">{tool?.name}</Small>
                      </div>
                      <div className="flex items-center gap-3">
                        {tool?.is_config_required &&
                          (agentToolConfigs?.some(
                            c =>
                              !c.value &&
                              toolManifests[tool.id]?.find(m => m.id === c.key)?.is_required ===
                                'true'
                          ) ||
                            !agentToolConfigs?.length) && (
                            <Tooltip message={<p>Required configuration incomplete</p>}>
                              <TriangleAlert className="w-5 h-5 text-error cursor-pointer" />
                            </Tooltip>
                          )}
                        <Button
                          size="icon_small"
                          variant="icon_ghost"
                          className="h-7 w-7"
                          onClick={() => {
                            // Ensure manifest is loaded first
                            if (!toolManifests[tool?.id || ''] && tool?.is_config_required) {
                              queryClient
                                .fetchQuery({
                                  queryKey: ['toolManifest', tool.id],
                                  queryFn: () =>
                                    get(`/agent/tool/${tool.id}`).then((response: unknown) => {
                                      const toolManifest =
                                        (response as MainResponse<ToolManifest> | undefined)?.data
                                          ?.tool_manifest?.configs || [];

                                      setToolManifests(prev => ({
                                        ...prev,
                                        [tool.id]: toolManifest,
                                      }));

                                      return toolManifest;
                                    }),
                                })
                                .then(manifest => {
                                  // Ensure config exists in state before opening drawer
                                  const agentTool = toolsList?.find(t => t.tool_id === tool?.id);

                                  setToolConfigs(prev => {
                                    const existingIndex = prev.findIndex(
                                      config => config.tool_id === tool?.id
                                    );
                                    const newConfig = {
                                      tool_id: tool?.id || '',
                                      configs: agentTool?.configs?.length
                                        ? agentTool.configs
                                        : manifest.map(config => ({
                                            key: config.id,
                                            value: '',
                                          })),
                                    };

                                    if (existingIndex !== -1) {
                                      return prev.map((config, index) =>
                                        index === existingIndex ? newConfig : config
                                      );
                                    } else {
                                      return [...prev, newConfig];
                                    }
                                  });

                                  setSelectedToolForSettings(tool || null);
                                  setIsSettingsOpen(true);
                                });
                            } else {
                              // Manifest already loaded, ensure configs are in state
                              const agentTool = toolsList?.find(t => t.tool_id === tool?.id);
                              const manifest = toolManifests[tool?.id || ''];

                              setToolConfigs(prev => {
                                const existingIndex = prev.findIndex(
                                  config => config.tool_id === tool?.id
                                );
                                const newConfig = {
                                  tool_id: tool?.id || '',
                                  configs: agentTool?.configs?.length
                                    ? agentTool.configs
                                    : manifest?.map(config => ({
                                        key: config.id,
                                        value: '',
                                      })) || [],
                                };

                                if (existingIndex !== -1) {
                                  return prev.map((config, index) =>
                                    index === existingIndex ? newConfig : config
                                  );
                                } else {
                                  return [...prev, newConfig];
                                }
                              });

                              setSelectedToolForSettings(tool || null);
                              setIsSettingsOpen(true);
                            }
                          }}
                          disabled={!tool?.is_config_required}
                        >
                          <Settings />
                        </Button>
                        <Button
                          variant="icon_ghost"
                          size="icon_small"
                          onClick={() => handleToolRemove(tool?.id || '')}
                        >
                          <X />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        <div className={cn('flex flex-col gap-3', !isCanvasAgent && 'lg:w-1/2')}>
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

          <div
            className={cn('overflow-y-auto flex-1 space-y-3 min-h-0', scrollStyles.scrollbarStyle)}
          >
            {isToolsLoading ? (
              <ToolsSkeleton />
            ) : (
              Object.entries(groupedTools).map(([type, tools]) => (
                <div key={type} className="space-y-2">
                  <ExtraSmall className="text-gray-500 font-medium">{type}</ExtraSmall>
                  {tools.map(tool => {
                    const isToolAdded =
                      selectedToolList && !!selectedToolList?.find(t => t?.id === tool.id)?.id;
                    const isDisabled = isToolAdded || (toolsList?.length || 0) >= 5;
                    return (
                      <div
                        key={tool.id}
                        className={cn(
                          'flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-200 bg-background',
                          isDisabled && 'bg-background-second opacity-50'
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <Image
                            src={tool?.tool_icon_uri || ''}
                            alt="Tool Icon"
                            width={24}
                            height={24}
                          />
                          <Small className={cn('font-medium')}>{tool.name}</Small>
                        </div>
                        <Tooltip
                          message={<p>Maximum 5 tools allowed</p>}
                          render={(toolsList?.length || 0) >= 5 && !isToolAdded}
                        >
                          <Button
                            size="icon_small"
                            variant="icon_ghost"
                            onClick={() => {
                              if (!isDisabled) {
                                handleToolSelect(tool);
                              }
                            }}
                            disabled={isDisabled}
                          >
                            <Plus />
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
      </div>

      <ConfigDrawer
        isOpen={isSettingsOpen}
        onClose={handleClose}
        selectedTool={selectedToolForSettings}
        onConfigChange={handleConfigChange}
        onSave={handleSave}
        toolConfigs={toolConfigs}
        toolManifest={
          selectedToolForSettings ? toolManifests[selectedToolForSettings.id] : undefined
        }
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

function ConfigDrawer({
  isOpen,
  onClose,
  selectedTool,
  toolConfigs,
  onConfigChange,
  onSave,
  toolManifest,
}: ConfigDrawerProps) {
  const configValues = toolConfigs.find(tool => tool.tool_id === selectedTool?.id)?.configs || [];

  // Show loading if manifest is not available yet
  const isLoadingManifest = isOpen && selectedTool?.is_config_required && !toolManifest?.length;

  return (
    <CustomDrawer isOpen={isOpen} onClose={onClose} width="537px">
      <div className="flex flex-col h-full">
        <div className="px-6 py-4 border-b">
          <div className="flex items-center gap-2">
            <div className="bg-gray-200 p-1 rounded-full">
              <Image
                src={selectedTool?.tool_icon_uri || ''}
                alt="Tool Icon"
                width={24}
                height={24}
              />
            </div>
            <h2 className="text-lg font-semibold">{selectedTool?.name}</h2>
          </div>
          <Small className="text-gray-500 mt-1">{selectedTool?.description}</Small>
        </div>
        <div className={cn('flex-1 overflow-y-auto p-6 space-y-6', scrollStyles.scrollbarStyle)}>
          {isLoadingManifest ? (
            <div className="text-center text-gray-500">
              <Small>Loading configuration options...</Small>
            </div>
          ) : configValues?.length > 0 ? (
            configValues.map(configValue => {
              // get the selected value for the config
              const config = toolManifest?.find(c => c.id === configValue.key);
              if (config) {
                return (
                  <InputWithLabel
                    key={config.id}
                    label={config.label}
                    type={config.type}
                    isRequired={config.is_required === 'true'}
                    tooltip={config.tooltip}
                    pattern={config.regex_validation}
                    options={config.options}
                    onChange={value => onConfigChange(config.id, value)}
                    value={configValue.value}
                  />
                );
              }
              return null;
            })
          ) : toolManifest && toolManifest?.length > 0 ? (
            <div className="text-center text-gray-500">
              <Small>Configuration fields will appear once initialized...</Small>
            </div>
          ) : (
            <div className="text-center text-gray-500">
              <Small>No configuration options available</Small>
            </div>
          )}
        </div>

        <div className="p-6 py-4 border-t mt-auto">
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={onSave} disabled={isLoadingManifest || configValues?.length === 0}>
              Save
            </Button>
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
        <div
          key={itemIndex}
          className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300"
        >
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
            <div
              key={itemIndex}
              className="flex items-center justify-between p-2 pr-6 rounded-lg border border-gray-300"
            >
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

import SearchComponent from "@/components/ui/search-component";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Tooltip } from "@/components/ui/tooltip";
import { Component, NodeGroup } from "@/hooks/data-fetching/useAutomation";
import { ChevronDown } from "lucide-react";
import { useTheme } from "next-themes";
import { useAutomation } from "@/contexts/automation-context";
import { useWorkflowManifest } from "@/hooks/data-fetching/useAutomation";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ExtraSmall } from "@/components/ui/typography";

function GroupMenuItem({ group }: { group: NodeGroup }) {
  const [isOpen, setIsOpen] = useState(false);
  const { theme } = useTheme();

  const isGroupNode = group.components.some(
    (component) => group.group_name !== component.component_type
  );

  if (!isGroupNode) {
    return (
      <>
        {group.components.map((component) => (
          <NodeMenuItem
            key={component.component_type}
            component={component}
            group={group}
          />
        ))}
      </>
    );
  }

  return (
    <div>
      <SidebarMenuItem
        className={cn(
          "flex items-center justify-between py-1.5 px-2 hover:bg-gray-100 rounded-md",
          "cursor-pointer mb-1"
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          {group.group_icon_light && (
            <Image
              src={
                theme === "dark"
                  ? group.group_icon_dark || "/placeholder.svg"
                  : group.group_icon_light || "/placeholder.svg"
              }
              className="w-4 h-4"
              alt="Group icon"
              width={16}
              height={16}
            />
          )}
          <span className="text-sm">{group.group_name}</span>
        </div>
        <div
          className={cn(
            "text-gray-500 transition-transform duration-200",
            isOpen ? "rotate-180" : "rotate-0"
          )}
        >
          <ChevronDown size={16} />
        </div>
      </SidebarMenuItem>

      <div
        className={cn(
          "overflow-hidden transition-all duration-200 ease-in-out",
          isOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        {group.components.map((component) => (
          <NodeMenuItem
            key={component.component_type}
            component={component}
            group={group}
            className="ml-4"
          />
        ))}
      </div>
    </div>
  );
}

function NodeMenuItem({
  component,
  group,
  className,
}: {
  component: Component;
  group: NodeGroup;
  className?: string;
}) {
  const { theme } = useTheme();
  const { activeNodeFamily } = useAutomation();

  const handleNodeClick = (nodeData: Component) => {
    if (activeNodeFamily) {
      const event = new CustomEvent("addNode", {
        detail: {
          ...nodeData,
          component_family: group.component_family,
          node_type:
            group.component_family === "Trigger Nodes" ? "trigger" : "action",
          component_type: nodeData.component_type,
          component_label: nodeData.component_type,
          icon: {
            light: nodeData.component_icon_light,
            dark: nodeData.component_icon_dark,
          },
          inputs: nodeData.inputs || [],
          outputs: nodeData.outputs || [],
        },
      });
      window.dispatchEvent(event);
    }
  };

  return (
    <Tooltip side="right" message={<p>{component.component_tool_tip}</p>}>
      <SidebarMenuItem
        draggable
        onDragStart={(e: React.DragEvent<HTMLLIElement>) => {
          e.dataTransfer.setData(
            "application/reactflow",
            JSON.stringify({
              ...component,
              component_family: group.component_family,
              node_type:
                group.component_family === "Trigger Nodes"
                  ? "trigger"
                  : "action",
              component_type: component.component_type,
              component_label: component.component_name?.default_value,
              icon: {
                light: component.component_icon_light,
                dark: component.component_icon_dark,
              },
              inputs: component.inputs || [],
              outputs: component.outputs || [],
            })
          );
          e.dataTransfer.effectAllowed = "move";
        }}
        className={cn(
          "flex items-center gap-2 py-1.5 px-2 hover:bg-gray-100 rounded-md cursor-pointer",
          className
        )}
        onClick={() => handleNodeClick(component)}
      >
        {component.component_icon_light && (
          <Image
            src={
              theme === "dark"
                ? component.component_icon_dark || "/placeholder.svg"
                : component.component_icon_light || "/placeholder.svg"
            }
            className="w-4 h-4"
            alt="Component icon"
            width={16}
            height={16}
          />
        )}
        <span className="text-sm">
          {component.component_name?.default_value}
        </span>
      </SidebarMenuItem>
    </Tooltip>
  );
}

function NodeFamilySection({
  nodes,
  family,
}: {
  nodes: NodeGroup[];
  family: string;
}) {
  return (
    <div className="mb-4">
      <ExtraSmall className="py-2">{family}</ExtraSmall>
      <SidebarMenu>
        {nodes.map((group) => (
          <GroupMenuItem key={group.group_name} group={group} />
        ))}
      </SidebarMenu>
    </div>
  );
}

export function AutomationSidebar() {
  const { data: manifestResponse, isLoading: isManifestLoading } =
    useWorkflowManifest();
  const nodes = manifestResponse?.data.result.manifest || [];

  const { state, isMobile } = useSidebar();
  const isCollapsed = !isMobile && state === "collapsed";
  const [searchValue, setSearchValue] = useState("");
  const { activeNodeFamily, setActiveNodeFamily } = useAutomation();

  useEffect(() => {
    if (!isMobile && state === "collapsed") {
      setActiveNodeFamily(null);
    }
  }, [isMobile, setActiveNodeFamily, state]);

  // Filter nodes based on search and component family
  const filteredNodes = nodes.filter((group: NodeGroup) => {
    const matchesSearch = group.components.some(
      (component) =>
        component.component_type
          .toLowerCase()
          .includes(searchValue.toLowerCase()) ||
        component.component_tool_tip
          .toLowerCase()
          .includes(searchValue.toLowerCase())
    );

    if (!activeNodeFamily) return matchesSearch;
    return (
      matchesSearch &&
      group.component_family
        .toLowerCase()
        .includes(activeNodeFamily.toLowerCase())
    );
  });

  // Group nodes by component_family
  const triggerNodes = filteredNodes.filter(
    (group) => group.component_family === "Trigger Nodes"
  );
  const actionNodes = filteredNodes.filter(
    (group) => group.component_family === "Action Nodes"
  );

  return (
    <>
      <Sidebar collapsible="icon" className="left-auto z-0">
        <SidebarHeader className={cn(isCollapsed && "pt-4")}>
          <SidebarMenu>
            <SidebarMenuItem
              className={cn(isCollapsed && "flex items-center justify-center")}
            >
              {isCollapsed && (
                <Tooltip side="right" message={<p>Expand</p>}>
                  <SidebarTrigger className="mt-0.5" />
                </Tooltip>
              )}
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem
              className={cn(isCollapsed && "flex items-center justify-center")}
            >
              <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:hidden group-data-[state=collapsed]:px-5">
                <ExtraSmall>Nodes</ExtraSmall>
                <div className="flex items-center gap-6">
                  <Tooltip side="bottom" message={<p>Minimize</p>}>
                    <SidebarTrigger />
                  </Tooltip>
                </div>
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        {!isCollapsed && (
          <SidebarContent className="p-2">
            <div className="mb-4">
              <div className="relative">
                <SearchComponent
                  className="mt-2"
                  inputClassName="h-7 bg-background"
                  placeholder="Search for node"
                  iconClassName="w-4 h-4 top-[11px] mt-1"
                  value={searchValue}
                  onChange={setSearchValue}
                />
              </div>
            </div>

            {isManifestLoading && state === "expanded" ? (
              <div className="space-y-2">
                <div className="space-y-1">
                  <Skeleton className="h-5 w-28 bg-gray-300" />
                  <Skeleton className="h-8 w-full bg-gray-300" />
                  <Skeleton className="h-8 w-full bg-gray-300" />
                </div>
                <div className="space-y-1 mt-6">
                  <Skeleton className="h-5 w-28 bg-gray-300" />
                  <Skeleton className="h-8 w-full bg-gray-300" />
                  <Skeleton className="h-8 w-full bg-gray-300" />
                  <Skeleton className="h-8 w-full bg-gray-300" />
                </div>
              </div>
            ) : (
              <>
                {triggerNodes.length > 0 || actionNodes.length > 0 ? (
                  <>
                    {(!activeNodeFamily || activeNodeFamily === "trigger") &&
                      triggerNodes.length > 0 && (
                        <NodeFamilySection
                          nodes={triggerNodes}
                          family="Trigger Nodes"
                        />
                      )}
                    {(!activeNodeFamily || activeNodeFamily === "action") &&
                      actionNodes.length > 0 && (
                        <NodeFamilySection
                          nodes={actionNodes}
                          family="Action Nodes"
                        />
                      )}
                  </>
                ) : (
                  <div className="text-sm text-gray-500 text-center py-4">
                    No nodes found
                  </div>
                )}
              </>
            )}
          </SidebarContent>
        )}
      </Sidebar>
      {isMobile && <SidebarTrigger className="mt-5 ml-3" />}
    </>
  );
}

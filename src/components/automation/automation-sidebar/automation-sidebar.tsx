import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar
} from "@/components/ui/sidebar";
import { ExtraSmall } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import * as React from "react";
import { Tooltip } from "@/components/ui/tooltip";
import SearchComponent from "@/components/ui/search-component";
import { nodes, NodeDefinition } from "@/hooks/data-fetching/use-automation";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { nodeIcons } from "@/hooks/data-fetching/use-automation";
import { useTheme } from "next-themes";
import { useAutomation } from "@/contexts/automation-context";

export type Chat = { id: string; title: string; group: string };

function NodeMenuItem({ node }: { node: NodeDefinition }) {
  const [isOpen, setIsOpen] = useState(false);
  const hasOptions = node.options && node.options.length > 0;
  const { theme } = useTheme();
  const { activeNodeId, activeNodeType } = useAutomation();

  const handleNodeClick = (nodeData: NodeDefinition) => {
    // Only dispatch event if there's an active node type
    if (activeNodeType) {
      const event = new CustomEvent('addNode', {
        detail: nodeData
      });
      window.dispatchEvent(event);
    }
  };

  return (
    <>
      <Tooltip side="right" message={<p>{node.component_tool_tip}</p>}>
        <SidebarMenuItem 
          draggable={!hasOptions}
          onDragStart={!hasOptions ? (e: React.DragEvent<HTMLLIElement>) => {
            e.dataTransfer.setData('application/reactflow', JSON.stringify(node));
            e.dataTransfer.effectAllowed = 'move';
          } : undefined}
          className={cn(
            "flex items-center justify-between py-1.5 px-2 hover:bg-gray-100 rounded-md",
            !hasOptions && "cursor-pointer",
            hasOptions && "cursor-pointer mb-1"
          )}
          onClick={() => {
            if (hasOptions) {
              setIsOpen(!isOpen);
            } else {
              handleNodeClick(node);
            }
          }}
        >
          <div className="flex items-center gap-2">
            {node.component_type && (
              <img 
                src={theme === 'dark' 
                  ? nodeIcons[node.component_type].dark 
                  : nodeIcons[node.component_type].light
                } 
                className="w-4 h-4"
                alt=""
              />
            )}
            <span className="text-sm">{node.component_label}</span>
          </div>
          {hasOptions && (
            <div className={cn(
              "text-gray-500 transition-transform duration-200",
              isOpen ? "rotate-180" : "rotate-0"
            )}>
              <ChevronDown size={16} />
            </div>
          )}
        </SidebarMenuItem>
      </Tooltip>

      {hasOptions && (
        <div className={cn(
          "overflow-hidden transition-all duration-200 ease-in-out",
          isOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        )}>
          {node.options?.map((option) => (
            <Tooltip 
              key={option.component_type} 
              side="right" 
              message={<p>{option.component_tool_tip}</p>}
            >
              <SidebarMenuItem 
                draggable
                onDragStart={(e: React.DragEvent<HTMLLIElement>) => {
                  e.dataTransfer.setData('application/reactflow', JSON.stringify(option));
                  e.dataTransfer.effectAllowed = 'move';
                }}
                className="flex items-center gap-2 py-1.5 px-2 ml-4 hover:bg-gray-100 rounded-md cursor-pointer"
                onClick={() => handleNodeClick(option)}
              >
                {option.component_type && (
                  <img 
                    src={theme === 'dark' 
                      ? nodeIcons[option.component_type].dark 
                      : nodeIcons[option.component_type].light
                    } 
                    className="w-4 h-4"
                    alt=""
                  />
                )}
                <span className="text-sm">{option.component_label}</span>
              </SidebarMenuItem>
            </Tooltip>
          ))}
        </div>
      )}
    </>
  );
}

function NodeCategorySection({ title, nodes }: { title: string; nodes: NodeDefinition[] }) {
  return (
    <div className="mb-4">
      <ExtraSmall className="py-2">{title}</ExtraSmall>
      <SidebarMenu>
        {nodes.map(node => (
          <NodeMenuItem key={node.component_type} node={node} />
        ))}
      </SidebarMenu>
    </div>
  );
}

export function AutomationSidebar() {

  return (
  <SidebarComponent />);
}

function SidebarComponent({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state, isMobile } = useSidebar();
  const isCollapsed = !isMobile && state === "collapsed";
  const [searchValue, setSearchValue] = useState("");
  const { activeNodeType, setActiveNodeType } = useAutomation();

  React.useEffect(()=>{
    if(!isMobile && state === 'collapsed'){
      setActiveNodeType(null);
    }
  },[state])

  // Filter nodes based on search
  const filteredNodes = {
    trigger_nodes: nodes.trigger_nodes.filter(node => 
      node.component_label.toLowerCase().includes(searchValue.toLowerCase())
    ),
    action_nodes: nodes.action_nodes.filter(node => {
      const matchesNodeLabel = node.component_label.toLowerCase().includes(searchValue.toLowerCase());
      const matchesOptionLabels = node.options?.some(option => 
        option.component_label.toLowerCase().includes(searchValue.toLowerCase())
      );
      return matchesNodeLabel || matchesOptionLabels;
    })
  };

  return (
    <>
      <Sidebar collapsible="icon" {...props} className="left-auto z-0">
        <SidebarHeader className={cn(isCollapsed && "pt-4")}>
          <SidebarMenu>
            <SidebarMenuItem className={cn(isCollapsed && "flex items-center justify-center")}>
              {isCollapsed && (
                <Tooltip side="right" message={<p>Expand</p>}>
                  <SidebarTrigger className="mt-0.5" />
                </Tooltip>
              )}
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem className={cn(isCollapsed && "flex items-center justify-center")}>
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

        {!isCollapsed && <SidebarContent className="p-2">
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
          
          {(filteredNodes.trigger_nodes.length > 0 || filteredNodes.action_nodes.length > 0) ? (
            <>
              {(!activeNodeType || activeNodeType === 'trigger') && filteredNodes.trigger_nodes.length > 0 && (
                <NodeCategorySection title="Trigger Nodes" nodes={filteredNodes.trigger_nodes} />
              )}
              {(!activeNodeType || activeNodeType === 'action') && filteredNodes.action_nodes.length > 0 && (
                <NodeCategorySection title="Action Nodes" nodes={filteredNodes.action_nodes} />
              )}
            </>
          ) : (
            <div className="text-sm text-gray-500 text-center py-4">
              No nodes found
            </div>
          )}
        </SidebarContent>}
      </Sidebar>
      {isMobile && <SidebarTrigger className="mt-5 ml-3" />}
    </>
  );
}

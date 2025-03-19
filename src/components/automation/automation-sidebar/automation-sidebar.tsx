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
import { useRouter } from "next/router";
import * as React from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { ChevronUp, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import SearchComponent from "@/components/ui/search-component";
import { nodes, NodeType } from "@/hooks/data-fetching/use-automation";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export type Chat = { id: string; title: string; group: string };

function NodeMenuItem({ type }: { type: NodeType }) {
  const [isOpen, setIsOpen] = useState(false);
  const hasOptions = type.options && type.options.length > 0;

  return (
    <>
      <SidebarMenuItem 
        className="flex items-center justify-between py-1.5 px-2 hover:bg-gray-100 rounded-md cursor-pointer"
        onClick={() => hasOptions && setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">{type.name}</span>
        </div>
        {hasOptions && (
          <div className="text-gray-500">
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        )}
      </SidebarMenuItem>
      
      {isOpen && type.options && (
        <div className="ml-4">
          {type.options.map(option => (
            <SidebarMenuItem 
              key={option.id}
              className="flex items-center gap-2 py-1.5 px-2 hover:bg-gray-100 rounded-md cursor-pointer"
            >
              <span className="text-sm">{option.name}</span>
            </SidebarMenuItem>
          ))}
        </div>
      )}
    </>
  );
}

function NodeCategorySection({ category }: { category: typeof nodes[0] }) {
  return (
    <div className="mb-4">
      <h3 className="text-sm font-medium mb-2 px-2">{category.name}</h3>
      <SidebarMenu>
        {category.types.map(type => (
          <NodeMenuItem key={type.id} type={type} />
        ))}
      </SidebarMenu>
    </div>
  );
}

export function AutomationSidebar() {
  return (
    <SidebarProvider className="w-fit" defaultOpen={false}>
      <SidebarComponent />
    </SidebarProvider>
  );
}

function SidebarComponent({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state, isMobile } = useSidebar();

  const router = useRouter();

  const isCollapsed = !isMobile && state === "collapsed";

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
              inputClassName="bg-background"
              placeholder="Search for node"
              // value={searchValue}
              // onChange={setSearchValue}
              />
            </div>
          </div>
          
          {nodes.map(category => (
            <NodeCategorySection key={category.id} category={category} />
          ))}
        </SidebarContent>}
      </Sidebar>
      {isMobile && <SidebarTrigger className="mt-5 ml-3" />}
    </>
  );
}

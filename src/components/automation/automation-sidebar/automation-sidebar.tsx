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
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import SearchComponent from "@/components/ui/search-component";

export type Chat = { id: string; title: string; group: string };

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
          
          <SidebarMenu>
          </SidebarMenu>
        </SidebarContent>}
      </Sidebar>
      {isMobile && <SidebarTrigger className="mt-5 ml-3" />}
    </>
  );
}

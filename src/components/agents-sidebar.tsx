import { Bot, ChevronDown } from "lucide-react";
import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarRail,
  SidebarTrigger,
  useSidebar
} from "@/components/ui/sidebar";

import { Box } from "@/components/ui/box";
import { Separator } from "@/components/ui/separator";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ExtraSmall, Small } from "@/components/ui/typography";
import { Agent, useGetAgents } from "@/hooks/data-fetching/useAgent";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/router";
import { Avatar } from "./ui/avatar";
import { Skeleton } from "./ui/skeleton";
import { Tooltip } from "./ui/tooltip";

export function AgentsSidebar() {
  return (
    <SidebarProvider defaultOpen={false} className="w-fit">
      <SidebarComponent />
    </SidebarProvider>
  );
}

export function SidebarComponent({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state, toggleSidebar } = useSidebar();
  const [isAgentsExpanded, setIsAgentsExpanded] = React.useState(false);

  const router = useRouter();

  const isAgentsActive = router.pathname.includes("/dashboard/agents");

  const { data: agentsResponse, isFetching } = useGetAgents();

  const agents = agentsResponse?.data.agents;

  return (
    <Sidebar collapsible="icon" {...props} className="left-auto">
      <SidebarHeader className={cn(state === "collapsed" && "pt-4")}>
        <SidebarMenu>
          <SidebarMenuItem className={cn(state === "collapsed" && "flex items-center justify-center")}>
            <SidebarMenuButton
              asChild
              size="lg"
              className="relative data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground "
            >
              <Box>
                <Link href="/dashboard/agents">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">I</div>
                    <div>
                      <h2 className="font-semibold">IdeaboxAI</h2>
                      <p className="text-sm text-gray-600">Enterprise</p>
                    </div>
                  </div>
                </Link>
                {state === "expanded" && <SidebarTrigger className="absolute right-0 top-[10px]" />}
              </Box>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          <SidebarMenuItem className={cn(state === "collapsed" && "flex items-center justify-center")}>
            {state === "collapsed" && <SidebarTrigger />}
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          <div className="group-data-[collapsible=icon]:hidden mt-2">
            <ExtraSmall>Workplace</ExtraSmall>
          </div>
        </SidebarMenu>
      </SidebarHeader>
      {state === "collapsed" && (
        <div className="flex items-center justify-center">
          <Separator className="w-8 text-center" />
        </div>
      )}
      <SidebarContent className="p-2">
        <SidebarMenu>
          <SidebarMenuItem className={cn(state === "collapsed" && "flex items-center justify-center")}>
            <Tooltip side="right" message={<Small className="z-[9999999]">Agents</Small>} render={state === "collapsed"}>
              <SidebarMenuButton
                onClick={() => {
                  if (state === "collapsed") {
                    toggleSidebar();
                    setIsAgentsExpanded(true);
                  }
                  setIsAgentsExpanded(!isAgentsExpanded);
                }}
                className={cn(
                  "h-9 p-2 rounded-md justify-start items-center gap-2 inline-flex overflow-hidden",
                  (isAgentsExpanded || isAgentsActive) && "bg-gray-300 hover:bg-gray-300"
                )}
              >
                <Bot className="h-4 w-4" />
                <Small>Agents</Small>
                <ChevronDown className={`ml-auto transition-transform duration-200 ${isAgentsExpanded ? "rotate-180" : ""}`} />
              </SidebarMenuButton>
            </Tooltip>
          </SidebarMenuItem>
          {isAgentsExpanded && (
            <div className="py-3">
              <AgentsList agents={agents} />
            </div>
          )}
          {/* <SidebarMenuItem className={cn(state === "collapsed" && "flex items-center justify-center")}>
            <SidebarMenuButton className="h-9 p-2 rounded-md justify-start items-center gap-2 inline-flex overflow-hidden">
              <Database className="h-4 w-4" />
              <Small>Knowledge Base</Small>
            </SidebarMenuButton>
          </SidebarMenuItem> */}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem className={cn(state === "collapsed" && "flex items-center justify-center")}>
            <SidebarMenuButton size="lg" className="relative data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground ">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8 rounded-lg bg-primary"></Avatar>
                <div className="flex flex-col gap-1 text-left">
                  <Small className="truncate font-semibold">Username</Small>
                  <ExtraSmall className="truncate font-light">email@email.com</ExtraSmall>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function AgentsList({ agents }: { agents: Agent[] | undefined }) {
  const router = useRouter();
  const currentAgentId = router.query.agent as string;

  if (!agents?.length) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-full bg-gray-300" />
        <Skeleton className="h-8 w-full bg-gray-300" />
      </div>
    );
  }
  return (
    <SidebarMenuSub>
      {agents?.map((agent) => (
        <SidebarMenuItem key={agent.id}>
          <SidebarMenuButton asChild className={cn("w-full h-auto", currentAgentId === agent.id && "bg-gray-300 hover:bg-gray-300")}>
            <Link href={`/dashboard/agents/${agent.id}/chat`}>
              <Small>{agent.name}</Small>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenuSub>
  );
}

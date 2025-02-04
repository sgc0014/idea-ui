import { ChevronDown, ChevronRight, LogOut, Moon, Sun } from "lucide-react";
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ExtraSmall, Small } from "@/components/ui/typography";
import { Agent, useGetAgents } from "@/hooks/data-fetching/useAgent";
import { getAuthToken } from "@/lib/http-client";
import { cn } from "@/lib/utils";
import { jwtDecode } from "jwt-decode";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/router";
import AgentSvg from "../../public/images/agentSvg";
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

type UserDetailsFromToken = {
  name: string;
  email: string;
  tenant: string;
};

export function SidebarComponent({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state, toggleSidebar } = useSidebar();
  const [isAgentsExpanded, setIsAgentsExpanded] = React.useState(false);
  const [userDetails, setUserDetails] = React.useState<UserDetailsFromToken>({ name: "", email: "", tenant: "" });

  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const isAgentsActive = router.pathname.includes("/dashboard/agents");

  const { data: agentsResponse } = useGetAgents();

  const agents = agentsResponse?.data.agents;

  React.useEffect(() => {
    const token = getAuthToken();
    if (token) {
      try {
        const decoded = jwtDecode(token) as UserDetailsFromToken;
        setUserDetails({
          name: decoded.name || "User",
          email: decoded.email || "user@example.com",
          tenant: decoded.tenant || "ideaboxai"
        });
      } catch (error) {
        console.error("Error decoding JWT token:", error);
      }
    }
  }, []);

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
                {state === "expanded" &&
                  <Tooltip message={<p>Minimize</p>}>
                    <SidebarTrigger className="absolute right-0 top-[10px]" />
                  </Tooltip>
                }
              </Box>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          <SidebarMenuItem className={cn(state === "collapsed" && "flex items-center justify-center")}>
            {state === "collapsed" &&
              <Tooltip side="bottom" message={<p>Expand</p>}>
                <SidebarTrigger />
              </Tooltip>
            }
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          <div className="group-data-[collapsible=icon]:hidden mt-2">
            <ExtraSmall>Workplace</ExtraSmall>
          </div>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          <SidebarMenuItem className={cn(state === "collapsed" && "flex items-center justify-center")}>
            <Tooltip side="right" message={<Small>Agents</Small>} render={state === "collapsed"}>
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
                  (isAgentsExpanded || isAgentsActive) && "bg-gray-300 hover:bg-gray-300 dark:bg-primary/30 hover:dark:bg-primary/40"
                )}
              >
                <AgentSvg />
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
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem className={cn(state === "collapsed" && "flex items-center justify-center")}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="relative flex justify-between data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground "
                >
                  <div className="flex items-center gap-2 justify-between">
                    <Avatar className="h-8 w-8 rounded-lg bg-primary"></Avatar>
                    <div className="flex flex-col gap-1 text-left">
                      <Small className="truncate font-semibold">{userDetails.name}</Small>
                      <ExtraSmall className="truncate font-light">{userDetails.email}</ExtraSmall>
                    </div>
                  </div>
                  <ChevronRight width={16} height={16} className="" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" className="mb-2">
                {theme === "light" ? (
                  <DropdownMenuItem className="flex justify-between w-56" onClick={() => setTheme("dark")}>
                    <div className="flex items-center gap-2">
                      <Sun width={16} height={16} />
                      Light Mode
                    </div>
                    <Tooltip message={<p>Enable dark mode</p>}>
                      <button
                        className="inline-flex items-center justify-center rounded-md border border-gray-200 bg-transparent h-6 w-6">
                          <Moon width={16} height={16}/>
                        <span className="sr-only">Toggle theme</span>
                      </button>
                    </Tooltip>

                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem className="flex justify-between w-56" onClick={() => setTheme("light")}>
                    <div className="flex items-center gap-2">
                      <Moon width={16} height={16}/>
                      Dark Mode
                    </div>
                    <Tooltip message={<p>Enable light mode</p>}>
                      <button className="inline-flex items-center justify-center rounded-md border border-gray-200 bg-transparent h-6 w-6">
                        <Sun width={16} height={16} />
                        <span className="sr-only">Toggle theme</span>
                      </button>
                    </Tooltip>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => {
                    document.cookie = "auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

                    router.push(`/auth/login/?realm=${userDetails.tenant}`);
                  }}
                >
                  <LogOut width={16} height={16} />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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
          <SidebarMenuButton
            asChild
            className={cn(
              "w-full h-auto",
              currentAgentId === agent.id && "bg-gray-300 hover:bg-gray-300 dark:bg-primary/30 hover:dark:bg-primary/40"
            )}
          >
            <Link href={`/dashboard/agents/${agent.id}/chat`}>
              <Small>{agent.name}</Small>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenuSub>
  );
}

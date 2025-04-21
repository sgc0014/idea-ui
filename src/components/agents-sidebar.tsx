import { ChevronRight, LogOut, Moon, Sun } from "lucide-react";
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
  useSidebar,
} from "@/components/ui/sidebar";

import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ExtraSmall, Small } from "@/components/ui/typography";
import { Agent } from "@/hooks/data-fetching/useAgent";
import { cn } from "@/lib/utils";
import { decode_auth_token } from "@/utilities/decode_auth_token";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/router";
import KnowledgebaseSvg from "../../public/images/knowledgebaseSvg";
import LogoSvg from "../../public/images/logoSvg";
import SmallAgentSvg from "../../public/images/smallAgentSvg";
import { Avatar } from "./ui/avatar";
import { Skeleton } from "./ui/skeleton";
import { Tooltip } from "./ui/tooltip";
import WorkflowAutomationSvg from "../../public/images/workflowAutomationSvg";

export function AgentsSidebar() {
  return (
    <SidebarProvider defaultOpen={false} className="w-fit">
      <SidebarComponent />
    </SidebarProvider>
  );
}

export function SidebarComponent({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const { state } = useSidebar();
  // const [isAgentsExpanded, setIsAgentsExpanded] = React.useState(false);
  const [userDetails, setUserDetails] = React.useState<{
    name: string;
    email: string;
    tenant: string;
  } | null>(null);

  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const isAgentsActive = router.pathname.includes("/dashboard/agents");
  const isAutomationActive = router.pathname.includes("/dashboard/automation");
  const isKnowledgeBaseActive = router.pathname.includes(
    "/dashboard/knowledge-base"
  );

  React.useEffect(() => {
    const user = decode_auth_token();
    setUserDetails(user);
  }, []);

  return (
    <Sidebar collapsible="icon" {...props} className="left-auto">
      <SidebarHeader className={cn(state === "collapsed" && "pt-4")}>
        <SidebarMenu>
          <SidebarMenuItem
            className={cn(
              state === "collapsed" && "flex items-center justify-center"
            )}
          >
            <SidebarMenuButton
              asChild
              size="lg"
              className="relative data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground "
            >
              <Box>
                <Link href="/dashboard/agents">
                  <div className="flex items-center gap-2">
                    <LogoSvg />
                    <div>
                      <h2 className="font-semibold">IdeaboxAI</h2>
                      <p className="text-sm text-gray-500">Enterprise</p>
                    </div>
                  </div>
                </Link>
                {state === "expanded" && (
                  <Tooltip message={<p>Minimize</p>}>
                    <SidebarTrigger className="absolute right-0 top-[10px] hover:bg-transparent" />
                  </Tooltip>
                )}
              </Box>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          <SidebarMenuItem
            className={cn(
              state === "collapsed" && "flex items-center justify-center mt-2.5"
            )}
          >
            {state === "collapsed" && (
              <Tooltip side="right" message={<p>Expand</p>}>
                <SidebarTrigger />
              </Tooltip>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          <div className="group-data-[collapsible=icon]:hidden mt-2">
            <ExtraSmall>Workplace</ExtraSmall>
          </div>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu className={cn(state === "collapsed" && "space-y-2")}>
          <SidebarMenuItem
            className={cn(
              state === "collapsed" && "flex items-center justify-center"
            )}
          >
            <Link href={`/dashboard/agents`}>
              <Tooltip
                side="right"
                message={<p>Agents</p>}
                render={state === "collapsed"}
              >
                <SidebarMenuButton
                  size="default"
                  // onClick={() => {
                  //   if (state === "collapsed") {
                  //     toggleSidebar();
                  //     setIsAgentsExpanded(true);
                  //   }
                  //   setIsAgentsExpanded(!isAgentsExpanded);
                  // }}
                  className={cn(
                    "h-10 p-2 rounded-md justify-start items-center gap-2 inline-flex leading-6",
                    isAgentsActive && "bg-background-active"
                  )}
                >
                  <div className={cn(state === "collapsed" && "ml-[-2px]")}>
                    <SmallAgentSvg />
                  </div>
                  <Small>Agents</Small>

                  {/* <ChevronDown className={`ml-auto transition-transform duration-200 ${isAgentsExpanded ? "rotate-180" : ""}`} /> */}
                </SidebarMenuButton>
              </Tooltip>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem
            className={cn(
              state === "collapsed" && "flex items-center justify-center"
            )}
          >
            <Link href={`/dashboard/knowledge-base`}>
              <Tooltip
                side="right"
                message={<p>Knowledge Base</p>}
                render={state === "collapsed"}
              >
                <SidebarMenuButton
                  size="default"
                  // onClick={() => {
                  //   if (state === "collapsed") {
                  //     toggleSidebar();
                  //     setIsAgentsExpanded(true);
                  //   }
                  //   setIsAgentsExpanded(!isAgentsExpanded);
                  // }}
                  className={cn(
                    "h-10 p-2 rounded-md justify-start items-center gap-2 inline-flex leading-6",
                    isKnowledgeBaseActive && "bg-background-active"
                  )}
                >
                  <div className={cn(state === "collapsed" && "ml-[-2px]")}>
                    <KnowledgebaseSvg />
                  </div>
                  <Small>Knowledge Base</Small>

                  {/* <ChevronDown className={`ml-auto transition-transform duration-200 ${isAgentsExpanded ? "rotate-180" : ""}`} /> */}
                </SidebarMenuButton>
              </Tooltip>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem
            className={cn(
              state === "collapsed" && "flex items-center justify-center"
            )}
          >
            <Link href={`/dashboard/automation`}>
              <Tooltip
                side="right"
                message={<p>Automation</p>}
                render={state === "collapsed"}
              >
                <SidebarMenuButton
                  size="default"
                  // onClick={() => {
                  //   if (state === "collapsed") {
                  //     toggleSidebar();
                  //     setIsAgentsExpanded(true);
                  //   }
                  //   setIsAgentsExpanded(!isAgentsExpanded);
                  // }}
                  className={cn(
                    "h-10 p-2 rounded-md justify-start items-center gap-2 inline-flex leading-6",
                    isAutomationActive && "bg-background-active"
                  )}
                >
                  <div className={cn(state === "collapsed" && "ml-[-2px]")}>
                    <WorkflowAutomationSvg />
                  </div>
                  <Small>Automation</Small>

                  {/* <ChevronDown className={`ml-auto transition-transform duration-200 ${isAgentsExpanded ? "rotate-180" : ""}`} /> */}
                </SidebarMenuButton>
              </Tooltip>
            </Link>
          </SidebarMenuItem>
          {/* {isAgentsExpanded && (
            <div className="py-3">
              <AgentsList agents={agents} />
            </div>
          )} */}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem
            className={cn(
              state === "collapsed" && "flex items-center justify-center"
            )}
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="relative flex justify-between data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground "
                >
                  <div className="flex items-center gap-2 justify-between">
                    <Avatar className="h-8 w-8 rounded-lg bg-primary"></Avatar>
                    <div className="flex flex-col gap-1 text-left">
                      <Small className="truncate font-semibold">
                        {userDetails?.name || "UserName"}
                      </Small>
                      <ExtraSmall className="truncate font-light">
                        {userDetails?.email || "UserEmail"}
                      </ExtraSmall>
                    </div>
                  </div>
                  <ChevronRight width={16} height={16} className="" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" className="mb-2">
                {theme === "light" ? (
                  <DropdownMenuItem
                    className="flex justify-between w-56"
                    onClick={() => setTheme("dark")}
                  >
                    <div className="flex items-center gap-2">
                      <Sun width={16} height={16} />
                      Light Mode
                    </div>
                    <Tooltip message={<p>Enable dark mode</p>}>
                      <Button
                        size="icon_small"
                        variant="icon"
                        className="bg-transparent"
                      >
                        <span className="sr-only">Toggle theme</span>
                        <Moon />
                      </Button>
                    </Tooltip>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    className="flex justify-between w-56"
                    onClick={() => setTheme("light")}
                  >
                    <div className="flex items-center gap-2">
                      <Moon width={16} height={16} />
                      Dark Mode
                    </div>
                    <Tooltip message={<p>Enable light mode</p>}>
                      <Button
                        size="icon_small"
                        variant="icon"
                        className="bg-transparent"
                      >
                        <Sun />
                        <span className="sr-only">Toggle theme</span>
                      </Button>
                    </Tooltip>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => {
                    document.cookie =
                      "auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

                    router.push(`/auth/login/?realm=${userDetails?.tenant}`);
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

export function AgentsList({ agents }: { agents: Agent[] | undefined }) {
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
              currentAgentId === agent.id &&
                "bg-gray-300 hover:bg-gray-300 dark:bg-primary/30 hover:dark:bg-primary/40"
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

import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar
} from "@/components/ui/sidebar";
import { ExtraSmall, Small } from "@/components/ui/typography";
import { useGetAgent } from "@/hooks/data-fetching/useAgent";
import { useCreateSession, useDeleteSession, useGetSessions, useUpdateSession } from "@/hooks/data-fetching/useSession";
import { cn } from "@/lib/utils";
import { Avatar } from "@radix-ui/react-avatar";
import { MessageCirclePlus, MoreVertical, Pencil, Search, Trash } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/router";
import * as React from "react";
import { Skeleton } from "./ui/skeleton";
import { Tooltip } from "./ui/tooltip";

export type Chat = { id: string; title: string; group: string };

export function ChatSidebar() {
  return (
    <SidebarProvider className="w-fit" defaultOpen={false}>
      <SidebarComponent />
    </SidebarProvider>
  );
}

function SidebarComponent({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state, isMobile } = useSidebar();
  const [renameDialogOpen, setRenameDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedChat, setSelectedChat] = React.useState<Chat | null>(null);
  const [newTitle, setNewTitle] = React.useState("");

  const router = useRouter();

  const { data: agentResponse } = useGetAgent(router.query.agent as string);

  const agent = agentResponse?.data;

  const handleRename = (chat: Chat) => {
    setSelectedChat(chat);
    setNewTitle(chat.title);
    setRenameDialogOpen(true);
  };

  const handleDelete = (chat: Chat) => {
    setSelectedChat(chat);
    setDeleteDialogOpen(true);
  };

  const { mutate: createSession, isPending: isCreatingSession } = useCreateSession(agent?.id || "");
  const { data: sessionsData } = useGetSessions(agent?.id || "");
  const { mutate: updateSession, isPending: isRenamingSession } = useUpdateSession(agent?.id || "");
  const { mutate: deleteSession, isPending: isDeletingSession } = useDeleteSession(agent?.id || "");

  const confirmRename = () => {
    if (selectedChat && newTitle.trim()) {
      updateSession(
        { id: selectedChat.id, data: { new_session_name: newTitle.trim() } },
        {
          onSuccess: () => {
            setRenameDialogOpen(false);
          }
        }
      );
    }
  };

  const confirmDelete = () => {
    if (selectedChat) {
      deleteSession(selectedChat.id, {
        onSuccess: () => {
          setDeleteDialogOpen(false);
        }
      });
    }
  };

  console.log("sessionsData", sessionsData);

  const groupedChats = React.useMemo(() => {
    if (!sessionsData?.data.agent_sessions) return {};

    const sortedSessions = [...sessionsData.data.agent_sessions].sort((a, b) => new Date(b.updated_on).getTime() - new Date(a.updated_on).getTime());

    return sortedSessions.reduce((acc, session) => {
      const date = new Date(session.updated_on);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      let group = "Last week";
      if (date.toDateString() === today.toDateString()) {
        group = "Today";
      } else if (date.toDateString() === yesterday.toDateString()) {
        group = "Yesterday";
      }

      if (!acc[group]) {
        acc[group] = [];
      }
      acc[group].push({
        id: session.id,
        title: session.session_name,
        group
      });
      return acc;
    }, {} as Record<string, Array<Chat>>);
  }, [sessionsData?.data.agent_sessions]);

  const isCollapsed = !isMobile && state === "collapsed";

  const isExpanded = !isMobile && state === "expanded";

  return (
    <>
      <Sidebar collapsible="icon" {...props} className="left-auto z-0">
        <SidebarHeader className={cn(isCollapsed && "pt-4")}>
          <SidebarMenu>
            <SidebarMenuItem className={cn(isCollapsed && "flex items-center justify-center")}>
              <SidebarMenuButton
                size="lg"
                className="relative data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                asChild
              >
                <Box>
                  <Avatar className="h-8 w-8 bg-primary rounded-lg"></Avatar>

                  {isExpanded && <SidebarTrigger className="absolute right-0 top-[10px]" />}
                </Box>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem className={cn(isCollapsed && "flex items-center justify-center")}>{isCollapsed && <SidebarTrigger />}</SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem className={cn(isCollapsed && "flex items-center justify-center")}>
              <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:hidden group-data-[state=collapsed]:px-5">
                <ExtraSmall>Chats</ExtraSmall>
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="ghost" className="rounded-full h-6 w-6">
                    <Search className="h-4 w-4" />
                  </Button>

                  <Link href={`/dashboard/agents/${agent?.id}/chat`}>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="rounded-full h-6 w-6"
                      disabled={isCreatingSession}
                      onClick={(e) => {
                        e.preventDefault();
                        if (agent?.id) {
                          const existingSessions = sessionsData?.data.agent_sessions || [];
                          const baseSessionName = "New Chat";
                          let counter = 1;
                          let newSessionName = baseSessionName;

                          while (existingSessions.some((session) => session.session_name === newSessionName)) {
                            newSessionName = `${baseSessionName} ${counter}`;
                            counter++;
                          }

                          createSession(
                            { session_name: newSessionName },
                            {
                              onSuccess: (response) => {
                                router.push(`/dashboard/agents/${agent.id}/chat/${response.data.id}`);
                              }
                            }
                          );
                        }
                      }}
                    >
                      {isCreatingSession ? (
                        <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                      ) : (
                        <MessageCirclePlus className="h-4 w-4" />
                      )}
                    </Button>
                  </Link>
                </div>
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        {isCollapsed && (
          <div className="flex items-center justify-center">
            <Separator className="w-8 text-center" />
          </div>
        )}
        <SidebarContent className="p-2">
          <SidebarMenu>
            <SidebarMenuItem className={cn(isCollapsed && "flex items-center justify-center ")}>
              {isCollapsed && (
                <Link href={`/dashboard/agents/${agent?.id}/chat`}>
                  <Tooltip message="New Chat" side="right">
                    <SidebarMenuButton className="flex items-center justify-center group relative">
                      <MessageCirclePlus className="h-4 w-4" />
                    </SidebarMenuButton>
                  </Tooltip>
                </Link>
              )}
            </SidebarMenuItem>
          </SidebarMenu>

          <ChatList groupedChats={groupedChats} agent={agent} onRename={handleRename} onDelete={handleDelete} />
        </SidebarContent>
      </Sidebar>
      {isMobile && <SidebarTrigger className="mt-5 ml-3" />}

      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Chat</DialogTitle>
          </DialogHeader>
          <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Enter new title" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameDialogOpen(false)} disabled={isRenamingSession}>
              Cancel
            </Button>
            <Button onClick={confirmRename} disabled={isRenamingSession}>
              {isRenamingSession ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin h-4 w-4 border-2 border-background border-t-transparent rounded-full" />
                  Saving...
                </div>
              ) : (
                "Save"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Chat?</DialogTitle>
          </DialogHeader>
          <p>This will permanently delete the chat and cannot be recovered.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={isDeletingSession}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isDeletingSession}>
              {isDeletingSession ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin h-4 w-4 border-2 border-background border-t-transparent rounded-full" />
                  Deleting...
                </div>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ChatList({
  groupedChats,
  agent,
  onRename,
  onDelete
}: {
  groupedChats: Record<string, Array<Chat>>;
  agent: any;
  onRename: (chat: Chat) => void;
  onDelete: (chat: Chat) => void;
}) {
  const [hoveredChatId, setHoveredChatId] = React.useState<string | null>(null);
  const { state } = useSidebar();

  if (!Object.keys(groupedChats).length && state === "expanded") {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-full bg-gray-300" />
        <Skeleton className="h-8 w-full bg-gray-300" />
      </div>
    );
  }

  return (
    <div className="space-y-6 group-data-[collapsible=icon]:hidden">
      {Object.entries(groupedChats).map(([group, groupChats]) => (
        <div key={group} className="px-3">
          <div className="mb-2">
            <ExtraSmall>{group}</ExtraSmall>
          </div>
          <div className="relative pl-2">
            <div className="absolute left-1 top-0 bottom-0 w-[1px] bg-border" />
            <div className="space-y-1">
              {groupChats.map((chat) => (
                <Link href={`/dashboard/agents/${agent?.id}/chat/${chat.id}`} key={chat.id}>
                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="w-full justify-between rounded-lg py-1"
                    onMouseEnter={() => setHoveredChatId(chat.id)}
                    onMouseLeave={() => setHoveredChatId(null)}
                  >
                    <Box className="w-full justify-between">
                      <Small>{chat.title}</Small>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6 rounded-full"
                            style={{
                              visibility: hoveredChatId === chat.id ? "visible" : "hidden"
                            }}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => onRename(chat)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onDelete(chat)}>
                            <Trash className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </Box>
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

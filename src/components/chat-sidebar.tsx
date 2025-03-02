import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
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
import {MessageCirclePlus, MoreHorizontal, MoreVertical, Pencil, Search, Trash} from "lucide-react";
import { Inter } from "next/font/google";
import Link from "next/link";
import { useRouter } from "next/router";
import * as React from "react";
import ChatSvg from "../../public/images/chatSvg";
import { Skeleton } from "./ui/skeleton";
import { Tooltip } from "./ui/tooltip";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

const inter = Inter({ subsets: ["latin"] });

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
  const [searchQuery, setSearchQuery] = React.useState("");
  const [tempChat, setTempChat] = React.useState<Chat | null>(null);

  const router = useRouter();

  const { agent: agentId } = router.query;

  const { data: agentResponse } = useGetAgent(agentId as string);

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

  const addNewChat = (e: any) => {
    e.preventDefault();
    if (agent?.id) {
      const tempChatSession = {
        id: "temp-" + Date.now().toString(),
        title: "New Chat",
        group: "Today"
      };
      setTempChat(tempChatSession);
      router.push(`/dashboard/agents/${agent.id}/chat`);
    }
  };

  const { isPending: isCreatingSession } = useCreateSession(agent?.id || "");
  const { data: sessionsData, isLoading: chatsLoading } = useGetSessions(agent?.id || "");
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

  //   Example of how dates are categorized:

  // Today: Any time from midnight today until now

  // Yesterday: Full previous day (midnight to midnight)

  // This week: Monday to Sunday of current week (excluding today/yesterday)

  // Last week: Previous full week (Monday to Sunday)

  // Older: Anything older than last week

  const groupedChats = React.useMemo(() => {
    if (!sessionsData?.data.agent_sessions) return {};

    const sortedSessions = [...sessionsData.data.agent_sessions].sort((a, b) => new Date(b.updated_on).getTime() - new Date(a.updated_on).getTime());

    // Get current date in local time
    const now = new Date();

    // Create reference dates at midnight local time
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    // Calculate start of this week (Monday)
    const startOfThisWeek = new Date(today);
    const dayOfWeek = today.getDay(); // 0 (Sunday) to 6 (Saturday)
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    startOfThisWeek.setDate(today.getDate() + diffToMonday);
    startOfThisWeek.setHours(0, 0, 0, 0);

    // Calculate start of last week
    const startOfLastWeek = new Date(startOfThisWeek);
    startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);

    // Initialize result with predefined group order
    const result: Record<string, Array<Chat>> = {
      Today: [],
      Yesterday: [],
      "This week": [],
      "Last week": [],
      Older: []
    };

    sortedSessions.forEach((session) => {
      // Convert UTC time to local browser time
      const date = new Date(session.updated_on);

      let group = "Older";

      if (date >= today) {
        group = "Today";
      } else if (date >= yesterday) {
        group = "Yesterday";
      } else if (date >= startOfThisWeek) {
        group = "This week";
      } else if (date >= startOfLastWeek) {
        group = "Last week";
      }

      result[group].push({
        id: session.id,
        title: session.session_name,
        group
      });
    });

    // Add temporary chat if it exists
    if (tempChat) {
      result[tempChat.group] = [tempChat, ...result[tempChat.group]];
    }

    // Remove empty groups
    Object.keys(result).forEach((key) => {
      if (result[key].length === 0) {
        delete result[key];
      }
    });

    return result;
  }, [sessionsData?.data.agent_sessions, tempChat]);

  React.useEffect(() => {
    // Only clear tempChat when navigating to a specific chat, not when creating a new one
    if (router.query.chat_id && !router.query.chat_id.toString().startsWith("temp-")) {
      setTempChat(null);
    }
  }, [router.query.chat_id]);

  const isCollapsed = !isMobile && state === "collapsed";

  return (
    <>
      <Sidebar collapsible="icon" {...props} className="left-auto z-0">
        <SidebarHeader className={cn(isCollapsed && "pt-4")}>
          <SidebarMenu>
            <SidebarMenuItem className={cn(isCollapsed && "flex items-center justify-center")}>
              {isCollapsed && (
                <Tooltip side="right" message={<p>Expand</p>}>
                  <SidebarTrigger className="mt-0.5"/>
                </Tooltip>
              )}
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem className={cn(isCollapsed && "flex items-center justify-center")}>
              <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:hidden group-data-[state=collapsed]:px-5">
                <ExtraSmall>Chats</ExtraSmall>
                <div className="flex items-center gap-2">
                  <Dialog>
                    <Tooltip message={<p>Search</p>}>
                      <DialogTrigger asChild>
                        <Button size="icon" variant="ghost" className="rounded-full h-6 w-6">
                          <Search className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                    </Tooltip>

                    <DialogContent className={`${inter.className} max-w-full p-0 h-96 overflow-hidden`} style={{ width: "715px" }}>
                      <VisuallyHidden><DialogTitle/></VisuallyHidden>
                      <Input
                        placeholder="Search history..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="max-w-full min-h-14 p-2 border-0 border-b border-b-input rounded-none focus-visible:outline-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                      <div className="pl-2 overflow-y-auto scrollbar-thin scrollbar-thumb-rounded-full scrollbar-track-rounded-full scrollbar-thumb-gray-300 scrollbar-track-background">
                        <SearchList
                          searchQuery={searchQuery}
                          groupedChats={groupedChats}
                          agent={agent}
                          onRename={handleRename}
                          onDelete={handleDelete}
                        />
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Link href={`/dashboard/agents/${agent?.id}/chat`}>
                    <Tooltip side="bottom" message={<p>New Chat</p>}>
                      <Button size="icon" variant="ghost" className="rounded-full h-6 w-6" disabled={isCreatingSession} onClick={addNewChat}>
                        {isCreatingSession ? (
                          <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                        ) : (
                          <MessageCirclePlus className="h-4 w-4" />
                        )}
                      </Button>
                    </Tooltip>
                  </Link>
                  <Tooltip side="bottom" message={<p>Minimize</p>}>
                    <SidebarTrigger />
                  </Tooltip>
                </div>
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent className="p-2">
          <SidebarMenu>
            <SidebarMenuItem className={cn(isCollapsed && "flex items-center justify-center ")}>
              {isCollapsed && (
                <Link href={`/dashboard/agents/${agent?.id}/chat`}>
                  <Tooltip message="New Chat" side="right">
                    <SidebarMenuButton className="flex items-center justify-center group relative" disabled={isCreatingSession} onClick={addNewChat}>
                      <MessageCirclePlus className="h-4 w-4" />
                    </SidebarMenuButton>
                  </Tooltip>
                </Link>
              )}
            </SidebarMenuItem>
          </SidebarMenu>

          <ChatList groupedChats={groupedChats} agent={agent} onRename={handleRename} onDelete={handleDelete} chatsLoading={chatsLoading} />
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
          <p className="text-text">This will permanently delete the chat and cannot be recovered.</p>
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
  onDelete,
  chatsLoading
}: {
  groupedChats: Record<string, Array<Chat>>;
  agent: any;
  onRename: (chat: Chat) => void;
  onDelete: (chat: Chat) => void;
  chatsLoading: boolean;
}) {
  const [hoveredChatId, setHoveredChatId] = React.useState<string | null>(null);
  const { state } = useSidebar();

  const router = useRouter();

  const { chat_id: sessionId } = router.query;

  if (chatsLoading && state === "expanded") {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-full bg-gray-300" />
        <Skeleton className="h-8 w-full bg-gray-300" />
      </div>
    );
  }

  if (!Object.keys(groupedChats).length && state === "expanded") {
    return <ExtraSmall className="text-center">Let&apos;s start a new chat!</ExtraSmall>;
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
            <div className="space-y-1 ml-1">
              {groupChats.map((chat) => (
                <Link href={`/dashboard/agents/${agent?.id}/chat/${chat.id}`} key={chat.id}>
                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className={cn(
                      "w-full justify-between rounded-lg py-1 mb-1 gap-0",
                      (sessionId === chat.id || chat.id.startsWith("temp-")) &&
                        "bg-background-active"
                    )}
                    onMouseEnter={() => setHoveredChatId(chat.id)}
                    onMouseLeave={() => setHoveredChatId(null)}
                  >
                    <Box className="w-full justify-between flex items-center">
                      <Small className="truncate">{chat.title}</Small>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6 rounded-full flex-shrink-0 hover:text-primary"
                            style={{
                              visibility: hoveredChatId === chat.id ? "visible" : "hidden"
                            }}
                          >
                            <MoreHorizontal className="h-4 w-4" />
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

function SearchList({
  groupedChats,
  agent,
  onRename,
  onDelete,
  searchQuery
}: {
  groupedChats: Record<string, Array<Chat>>;
  agent: any;
  onRename: (chat: Chat) => void;
  onDelete: (chat: Chat) => void;
  searchQuery: string;
}) {
  const [hoveredChatId, setHoveredChatId] = React.useState<string | null>(null);
  const { state } = useSidebar();

  // Filter chats based on search query
  const filteredGroupedChats = React.useMemo(() => {
    if (!searchQuery.trim()) return groupedChats;

    const filtered: Record<string, Array<Chat>> = {};
    Object.entries(groupedChats).forEach(([group, chats]) => {
      const matchingChats = chats.filter((chat) => chat.title.toLowerCase().includes(searchQuery.toLowerCase()));
      if (matchingChats.length > 0) {
        filtered[group] = matchingChats;
      }
    });
    return filtered;
  }, [groupedChats, searchQuery]);

  if (!Object.keys(groupedChats).length && state === "expanded") {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-full bg-gray-300" />
        <Skeleton className="h-8 w-full bg-gray-300" />
      </div>
    );
  }

  const hasResults = Object.keys(filteredGroupedChats).length > 0;

  return (
    <div className="group-data-[collapsible=icon]:hidden">
      {!hasResults && searchQuery && (
        <div className="text-center py-4 text-gray-500">
          <Small>No chats found matching {searchQuery}</Small>
        </div>
      )}
      {Object.entries(filteredGroupedChats).map(([group, groupChats]) => (
        <div key={group}>
          <div className="mb-2">
            <ExtraSmall className="pl-3 text-text">{group}</ExtraSmall>
          </div>
          <div className="relative">
            <div className="space-y-1">
              {groupChats.map((chat) => (
                <DialogClose asChild key={chat.id}>
                  <Link href={`/dashboard/agents/${agent?.id}/chat/${chat.id}`}>
                    <Button
                      asChild
                      size="sm"
                      variant="ghost"
                      className="w-full justify-between rounded-lg py-1"
                      onMouseEnter={() => setHoveredChatId(chat.id)}
                      onMouseLeave={() => setHoveredChatId(null)}
                    >
                      <Box>
                        <div className="flex gap-2">
                          <ChatSvg />
                          <Small>{chat.title}</Small>
                        </div>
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
                </DialogClose>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

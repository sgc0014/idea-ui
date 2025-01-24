import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  useSidebar,
} from "@/components/ui/sidebar";
import { ExtraSmall, Small } from "@/components/ui/typography";
import { agents, cn } from "@/lib/utils";
import { Avatar } from "@radix-ui/react-avatar";
import {
  MessageCirclePlus,
  MoreVertical,
  Pencil,
  Search,
  Trash,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/router";
import * as React from "react";
import { Tooltip } from "./ui/tooltip";

type Chat = {
  id: string;
  title: string;
  group: string;
};

const chats: Chat[] = [
  { id: "1", title: "New chat", group: "Today" },
  { id: "2", title: "Invoice-2025", group: "Today" },
  { id: "3", title: "Chat 1", group: "Yesterday" },
  { id: "4", title: "Chat 2", group: "Yesterday" },
  { id: "5", title: "Chat 3", group: "Yesterday" },
  { id: "6", title: "Chat 4", group: "Last week" },
  { id: "7", title: "Overdue Invoices...", group: "Last week" },
];

export function ChatSidebar() {
  return (
    <SidebarProvider className="w-fit" defaultOpen={false}>
      <SidebarComponent />
    </SidebarProvider>
  );
}

function SidebarComponent({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state, isMobile } = useSidebar();
  // const [chatsState, setChatsState] = React.useState<Chat[]>(chats);
  const [renameDialogOpen, setRenameDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedChat, setSelectedChat] = React.useState<Chat | null>(null);
  const [newTitle, setNewTitle] = React.useState("");
  const [hoveredChatId, setHoveredChatId] = React.useState<string | null>(null);

  const router = useRouter();

  const agent = agents.find((agent) => agent.id === router.query.agent);

  const handleRename = (chat: Chat) => {
    setSelectedChat(chat);
    setNewTitle(chat.title);
    setRenameDialogOpen(true);
  };

  const handleDelete = (chat: Chat) => {
    setSelectedChat(chat);
    setDeleteDialogOpen(true);
  };

  const confirmRename = () => {
    if (selectedChat && newTitle.trim()) {
      // setChatsState((prev) => prev.map((chat) => (chat.id === selectedChat.id ? { ...chat, title: newTitle.trim() } : chat)));
      setRenameDialogOpen(false);
    }
  };

  const confirmDelete = () => {
    if (selectedChat) {
      // setChatsState((prev) => prev.filter((chat) => chat.id !== selectedChat.id));
      setDeleteDialogOpen(false);
    }
  };

  const groupedChats = React.useMemo(() => {
    return chats.reduce((acc, chat) => {
      if (!acc[chat.group]) {
        acc[chat.group] = [];
      }
      acc[chat.group].push(chat);
      return acc;
    }, {} as Record<string, Chat[]>);
  }, []);

  const isCollapsed = !isMobile && state === "collapsed";

  const isExpanded = !isMobile && state === "expanded";

  return (
    <>
      <Sidebar collapsible="icon" {...props} className="left-auto z-0">
        <SidebarHeader className={cn(isCollapsed && "pt-4")}>
          <SidebarMenu>
            <SidebarMenuItem
              className={cn(isCollapsed && "flex items-center justify-center")}
            >
              <SidebarMenuButton
                size="lg"
                className="relative data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                asChild
              >
                <Box>
                  <Avatar className="h-8 w-8 bg-primary rounded-lg"></Avatar>

                  {isExpanded && (
                    <SidebarTrigger className="absolute right-0 top-[10px]" />
                  )}
                </Box>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem
              className={cn(isCollapsed && "flex items-center justify-center")}
            >
              {isCollapsed && <SidebarTrigger />}
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem
              className={cn(isCollapsed && "flex items-center justify-center")}
            >
              <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:hidden group-data-[state=collapsed]:px-5">
                <ExtraSmall>Chats</ExtraSmall>
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full h-6 w-6"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                  <Link href={`/dashboard/agents/${agent?.id}/chat`}>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="rounded-full h-6 w-6"
                    >
                      <MessageCirclePlus className="h-4 w-4" />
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
            <SidebarMenuItem
              className={cn(isCollapsed && "flex items-center justify-center ")}
            >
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
                      <Link
                        href={`/dashboard/agents/${agent?.id}/chat/${chat.id}`}
                        key={chat.id}
                      >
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
                                    visibility:
                                      hoveredChatId === chat.id
                                        ? "visible"
                                        : "hidden",
                                  }}
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuItem
                                  onClick={() => handleRename(chat)}
                                >
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Rename
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDelete(chat)}
                                >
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
        </SidebarContent>
      </Sidebar>
      {isMobile && <SidebarTrigger className="mt-5 ml-3" />}

      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Chat</DialogTitle>
          </DialogHeader>
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Enter new title"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRenameDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={confirmRename}>Save</Button>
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
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

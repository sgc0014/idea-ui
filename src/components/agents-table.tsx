import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { DataTable } from "./ui/data-table";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Agent } from "@/hooks/data-fetching/useAgent";
import { decodeAuthToken } from "@/utilities/decodeAuthToken";
import Link from "next/link";
import * as React from "react";
import AgentSvg from "../../public/images/agentSvg";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";

const CreatedByCell: React.FC = () => {
  const [userDetails, setUserDetails] = React.useState<{
    name: string;
    email: string;
  } | null>(null);

  React.useEffect(() => {
    const user = decodeAuthToken();
    setUserDetails(user);
  }, []);

  if (!userDetails) {
    return <div className="text-sm text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="flex items-center justify-start gap-2">
      <Avatar className="h-4 w-4 rounded-full bg-primary"></Avatar>
      <span className="truncate font-semibold">{userDetails.name || "Unknown user"}</span>
    </div>
  );
};

export const columns: ColumnDef<Agent>[] = [
  //   {
  //     id: "select",
  //     header: ({ table }) => (
  //       <Checkbox
  //         checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
  //         onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
  //         aria-label="Select all"
  //       />
  //     ),
  //     cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" />,
  //     enableSorting: false,
  //     enableHiding: false
  //   },
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button className="pl-0" variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Agent Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-3">
          <AgentSvg />
          <Link href={`/dashboard/agents/${row.original.id}/chat`}>
            <span className="font-medium hover:underline">{row.getValue("name")}</span>
          </Link>
        </div>
      );
    }
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => <div className="text-sm text-muted-foreground max-w-[300px] truncate">{row.getValue("description")}</div>
  },
  {
    accessorKey: "updated_on",
    header: ({ column }) => {
      return (
        <Button variant="ghost" className="pl-0" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Last Modified
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue("updated_on"));
      return (
        <div className="text-sm text-muted-foreground">
          {date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true
          })}
        </div>
      );
    }
  },
  {
    accessorKey: "created_by",
    header: "Created By",
    cell: () => <CreatedByCell />
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const agent = row.original;
      //   const { toast } = useToast();
      //   const { mutate: deleteAgent } = useDeleteAgent();
      //   const { mutate: updateAgent } = useUpdateAgent();

      //   const handleDelete = () => {
      //     if (confirm("Are you sure you want to delete this agent?")) {
      //       deleteAgent(agent.id, {
      //         onSuccess: () => {
      //           toast({
      //             title: "Success",
      //             description: "Agent deleted successfully"
      //           });
      //         },
      //         onError: (error) => {
      //           toast({
      //             title: "Error",
      //             description: error.message,
      //             variant: "destructive"
      //           });
      //         }
      //       });
      //     }
      //   };

      const handleEdit = () => {
        // Implement edit functionality
        console.log("Edit agent:", agent.id);
      };

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[160px]">
            <DropdownMenuItem onClick={handleEdit} className="gap-2">
              <span>Edit</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive gap-2">
              <span>Delete</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
  }
];

export function AgentsTable({ agents, isFetching }: { agents: Agent[]; isFetching?: boolean }) {
  return (
    <div>
      <DataTable columns={columns} data={agents} isLoading={isFetching} searchPlaceholder="Search for agent" />
    </div>
  );
}

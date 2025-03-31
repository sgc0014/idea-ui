import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { DataTable } from "../ui/data-table";

import ActionsCell from "@/components/agents-table/ActionsCell";
import { Button } from "@/components/ui/button";
import DescriptionCell from "@/components/ui/table/description-cell";
import Cell from "@/components/ui/table/select-cell/cell";
import Header from "@/components/ui/table/select-cell/header";
import { Agent, useBulkDeleteAgent } from "@/hooks/data-fetching/useAgent";
import { toast } from "@/hooks/use-toast";
import Link from "next/link";
import SmallAgentSvg from "../../../public/images/smallAgentSvg";

export const columns: ColumnDef<Agent>[] = [
  {
    id: "select",
    header: ({ table }) => <Header table={table} />,
    cell: ({ row }) => <Cell row={row} />,
    enableSorting: false,
    enableHiding: false
  },
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button className="pl-0 hover:bg-transparent" variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Agent Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-3">
          <SmallAgentSvg width={16} height={12} />
          <Link href={`/dashboard/agents/${row.original.id}/chat`}>
            <span className="font-medium hover:underline hover:text-primary text-gray-900">{row.getValue("name")}</span>
          </Link>
        </div>
      );
    }
  },
  {
    accessorKey: "description",
    header: () => {
      return <span className="text-text">Description</span>;
    },
    cell: ({ row }) => <DescriptionCell value={row.getValue("description")} />
  },
  {
    accessorKey: "updated_on",
    header: ({ column }) => {
      return (
        <Button variant="ghost" className="pl-0 hover:bg-transparent" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Last Modified
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue("updated_on"));
      return (
        <div className="text-sm text-text">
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
  // {
  //   accessorKey: "created_by_display_name",
  //   header: () => {
  //     return <span className="text-gray-900">Created By</span>;
  //   },
  //   cell: ({ row }) => {
  //     return (
  //       <div className="flex items-center justify-start gap-2">
  //         <Avatar className="h-4 w-4 rounded-full bg-primary"></Avatar>
  //         <Small className="truncate text-gray-900">{row.getValue("created_by_display_name") || "User"}</Small>
  //       </div>
  //     );
  //   }
  // },
  {
    id: "actions",
    cell: ({ row }) => <ActionsCell row={row} />
  }
];

export function AgentsTable({
  agents,
  isFetching,
  onSelectionChange
}: {
  agents: Agent[];
  isFetching?: boolean;
  onSelectionChange?: (selectedRows: Agent[]) => void;
}) {
  const { mutateAsync: bulkDelete, isPending: isDeleting } = useBulkDeleteAgent();

  return (
    <div>
      <DataTable
        columns={columns}
        data={agents}
        isLoading={isFetching}
        searchPlaceholder="Search for agent"
        tableContentName="Agent"
        meta={{
          onSelectionChange: onSelectionChange || (() => {})
        }}
        handleDelete={async (ids: string[]) => {
          try {
            await bulkDelete({ agent_ids: ids });
            toast({
              title: "Agents deleted successfully"
            });
          } catch (error) {
            toast({
              title: "Failed to delete agents",
              description: error instanceof Error ? error.message : "An unexpected error occurred",
              variant: "destructive"
            });
          }
        }}
        isDeleting={isDeleting}
        getRowId={(row: Agent) => row.id}
        isDeleteDisabled={(row: Agent) => row.is_ideaboxai_template_agent}
      />
    </div>
  );
}

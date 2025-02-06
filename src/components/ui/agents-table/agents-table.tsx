import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { DataTable } from "./data-table";

import { Button } from "@/components/ui/button";
import { Agent } from "@/hooks/data-fetching/useAgent";
import Link from "next/link";
import * as React from "react";
import AgentSvg from "../../../../public/images/agentSvg";
import { Checkbox } from "@/components/ui/checkbox";
import CreatedByCell from "@/components/ui/agents-table/CreatedByCell";
import ActionsCell from "@/components/ui/agents-table/ActionsCell";

export const columns: ColumnDef<Agent>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          className="mt-1"
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) =>
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="mt-1"
        />,
      enableSorting: false,
      enableHiding: false
    },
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
    cell: ({ row }) => <ActionsCell row={row} />
  }
];

export function AgentsTable({
                              agents,
                              isFetching,
                              onSelectionChange,
                            }: {
  agents: Agent[];
  isFetching?: boolean;
  onSelectionChange?: (selectedRows: Agent[]) => void;
}) {
  return (
    <div>
      <DataTable
        columns={columns}
        data={agents}
        isLoading={isFetching}
        searchPlaceholder="Search for agent"
        meta={{
          onSelectionChange: onSelectionChange || (() => {}),
        }}
      />
    </div>
  );
}

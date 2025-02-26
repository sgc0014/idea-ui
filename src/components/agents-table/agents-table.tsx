import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { DataTable } from "../ui/data-table";

import ActionsCell from "@/components/agents-table/ActionsCell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Agent } from "@/hooks/data-fetching/useAgent";
import { Avatar } from "@radix-ui/react-avatar";
import Image from "next/image";
import Link from "next/link";
import { Small } from "../ui/typography";
import { cn } from "@/lib/utils";

export const columns: ColumnDef<Agent>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        className={cn("mt-1 opacity-0 group-hover:opacity-100", table.getIsAllPageRowsSelected() && "opacity-100")}
        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row"
                className={cn("mt-1 opacity-0 group-hover:opacity-100", row.getIsSelected() && "opacity-100")}
      />
    ),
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
          <Image src={row?.original.agent_icon_uri || ""} alt="Agent Icon" width={24} height={24} />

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
    accessorKey: "created_by_display_name",
    header: "Created By",
    cell: ({ row }) => {
      return (
        <div className="flex items-center justify-start gap-2">
          <Avatar className="h-4 w-4 rounded-full bg-primary"></Avatar>
          <Small className="truncate">{row.getValue("created_by_display_name") || "User"}</Small>
        </div>
      );
    }
  },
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
      />
    </div>
  );
}

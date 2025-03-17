import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, AlertTriangle } from "lucide-react";
import { DataTable } from "../ui/data-table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Switch } from "@/components/ui/switch";
import { Avatar } from "@/components/ui/avatar";

export interface Automation {
  id: string;
  name: string;
  last_executed: string | null;
  last_modified: string;
  run_status: 'scheduled' | 'error' | 'inactive';
  created_by: {
    name: string;
    avatar?: string;
  };
  is_active: boolean;
}

// Mock data - remove this when APIs are binded
const mockAutomations: Automation[] = [
  {
    id: "1",
    name: "Invoice Management",
    last_executed: "2024-01-24T11:23:00",
    last_modified: "2024-01-24T11:23:00",
    run_status: 'scheduled',
    created_by: {
      name: "Xiyuan HU",
      avatar: "/avatars/xiyuan.png"
    },
    is_active: true
  },
  {
    id: "2",
    name: "Invoice Management",
    last_executed: "2024-01-24T11:23:00",
    last_modified: "2024-01-24T11:23:00",
    run_status: 'inactive',
    created_by: {
      name: "Xiyuan HU",
      avatar: "/avatars/xiyuan.png"
    },
    is_active: false
  },
  {
    id: "3",
    name: "Inventory Management",
    last_executed: null,
    last_modified: "2024-01-24T11:23:00",
    run_status: 'error',
    created_by: {
      name: "Xiyuan HU",
      avatar: "/avatars/xiyuan.png"
    },
    is_active: false
  },
];

export const columns: ColumnDef<Automation>[] = [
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
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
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
        <Button className="pl-0 text-gray-900" variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Automation Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <Link href={`/dashboard/automation/${row.original.id}`}>
          <span className="font-medium hover:underline hover:text-primary text-gray-900">{row.getValue("name")}</span>
        </Link>
      );
    }
  },
  {
    accessorKey: "last_executed",
    header: ({ column }) => {
      return (
        <Button variant="ghost" className="pl-0 text-gray-900" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Last Executed
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = row.getValue("last_executed");
      if (!date) return "-";
      return (
        <div className="text-sm text-gray-900">
          {new Date(date as string).toLocaleDateString("en-US", {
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
    accessorKey: "last_modified",
    header: ({ column }) => {
      return (
        <Button variant="ghost" className="pl-0 text-gray-900" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Last Modified
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = row.getValue("last_modified");
      return (
        <div className="text-sm text-gray-900">
          {new Date(date as string).toLocaleDateString("en-US", {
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
    accessorKey: "run_status",
    header: "Run Status",
    cell: ({ row }) => {
      const status = row.getValue("run_status") as string;
      if (status === 'error') {
        return (
          <div className="flex items-center gap-1 text-error">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-sm">Error</span>
          </div>
        );
      }
      return (
        <div className="text-sm text-gray-900">
          {status === 'scheduled' ? 'Scheduled: Jan 30, 2025, 11:23 AM' : '-'}
        </div>
      );
    }
  },
  {
    accessorKey: "created_by",
    header: "Create By",
    cell: ({ row }) => {
      const createdBy = row.original.created_by;
      return (
        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            {createdBy.avatar && <img src={createdBy.avatar} alt={createdBy.name} />}
          </Avatar>
          <span className="text-sm text-gray-900">{createdBy.name}</span>
        </div>
      );
    }
  },
  {
    id: "is_active",
    cell: ({ row }) => {
      return (
        <Switch
          checked={row.original.is_active}
          onCheckedChange={(checked) => {
            console.log('Toggle automation:', row.original.id, checked);
          }}
        />
      );
    }
  }
];

export function AutomationTable({
  automations = mockAutomations,
  isFetching,
  onSelectionChange
}: {
  automations?: Automation[];
  isFetching?: boolean;
  onSelectionChange?: (selectedRows: Automation[]) => void;
}) {
  return (
    <div>
      <DataTable
        columns={columns}
        data={automations}
        isLoading={isFetching}
        searchPlaceholder="Search for automation"
        tableContentName="Automation"
        meta={{
          onSelectionChange: onSelectionChange || (() => {})
        }}
      />
    </div>
  );
} 
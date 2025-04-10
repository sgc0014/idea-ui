import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { DataTable } from "@/components/ui/data-table";
import { useAutomationLogs } from "@/hooks/use-automation-logs";
import { Button } from "@/components/ui/button";
import LogsSvg from "../../../../public/images/logsSvg";
import UnscheduledSvg from "../../../../public/images/unscheduledSvg";
import ScheduleSvg from "../../../../public/images/scheduleSvg";
import NotStartedSvg from "../../../../public/images/notStartedSvg";

export interface AutomationLog {
  run_id: string;
  next_execution: string | null;
  last_execution_status: "Running" | "Not Started" | "Paused";
}

const columns: ColumnDef<AutomationLog>[] = [
  {
    accessorKey: "run_id",
    header: () => {
      return (
        <div className="pl-0 text-gray-700 hover:bg-transparent">Run ID</div>
      );
    },
  },
  {
    accessorKey: "next_execution",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          className="pl-0 text-gray-700 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Next Execution
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = row.getValue("next_execution") as string;
      if (!value) {
        return (
          <div className="flex items-center gap-2">
            <UnscheduledSvg className="w-3.5 h-3.5 text-gray-600" />
            <span>UnScheduled</span>
          </div>
        );
      }
      return (
        <div className="flex items-center gap-2">
          <ScheduleSvg className="w-3.5 h-3.5 text-gray-600" />
          <span>{value.toString()}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "last_execution_status",
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="pl-0 text-gray-700 hover:bg-transparent"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Execution
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const status = row.getValue("last_execution_status") as string;
      return (
        <div className="flex items-center gap-2">
          {status === "Not Started" ? (
            <NotStartedSvg className="w-3.5 h-3.5 text-gray-600" />
          ) : status === "Running" ? (
            <Loader2
              size={14}
              className="text-secondary mr-1 animate-spin"
              strokeWidth={3}
            />
          ) : (
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
          )}
          {status}
        </div>
      );
    },
  },
  {
    id: "run_log",
    header: () => (
      <div className="pl-0 text-gray-700 hover:bg-transparent">Run Log</div>
    ),
    cell: () => (
      <button className="p-2 hover:bg-gray-100 rounded border border-gray-100/90">
        <LogsSvg className="w-5 h-5" />
      </button>
    ),
  },
];

export function RunLogs() {
  const params = useParams();
  const { data: logs, isLoading } = useAutomationLogs(
    params.automation as string
  );

  return (
    <DataTable
      columns={columns}
      data={logs || []}
      isLoading={isLoading}
      searchPlaceholder="Search run logs"
      tableContentName="Run Logs"
      getRowId={(row: AutomationLog) => row.run_id}
    />
  );
}

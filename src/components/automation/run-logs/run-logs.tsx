import { ColumnDef } from "@tanstack/react-table";
import {
  ArrowUpDown,
  Calendar,
  CalendarOff,
  CircleCheck,
  Loader2,
  Pause,
  TriangleAlert,
} from "lucide-react";
import { useParams } from "next/navigation";
import { DataTable } from "@/components/ui/data-table";
import {
  AutomationLog,
  useAutomationLogs,
  useExecutionLogs,
} from "@/hooks/data-fetching/useAutomationLogs";
import { Button } from "@/components/ui/button";
import LogsSvg from "../../../../public/images/logsSvg";
import NotStartedSvg from "../../../../public/images/notStartedSvg";
import { useState } from "react";
import { LogViewerDialog } from "./log-viewer-dialog";
import PausedScheduleSvg from "@/components/icons/paused-schedule-svg";
import { humanise } from "@/utilities/string";

export function RunLogs() {
  const params = useParams();
  const [currentPage, setCurrentPage] = useState(1);
  const { data, isLoading } = useAutomationLogs(params.automation as string, {
    page: currentPage,
    pageSize: 10,
  });
  const [selectedLog, setSelectedLog] = useState<AutomationLog | null>(null);
  const { data: logs, isLoading: logsLoading } = useExecutionLogs(
    params.automation as string,
    selectedLog?.id ?? null,
    !!selectedLog
  );

  const columns: ColumnDef<AutomationLog>[] = [
    {
      accessorKey: "workflow_id",
      header: "Run ID",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="text-sm">{row.original.workflow_id}</span>
        </div>
      ),
    },
    {
      accessorKey: "next_execution",
      enableSorting: true,
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="pl-0 text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Next Execution
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const status = row.getValue("last_execution_status") as string;
        const value = row.getValue("next_execution")
          ? new Date(row.getValue("next_execution"))
          : null;

        console.log("value", value);
        return (
          <div className="flex items-center gap-2">
            {status === "paused" ? (
              <PausedScheduleSvg className="w-3.5 h-3.5 text-text" />
            ) : value ? (
              <Calendar className="w-3.5 h-3.5 text-text" />
            ) : (
              <CalendarOff className="w-3.5 h-3.5 text-text" />
            )}
            {value
              ? value.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                })
              : "UnScheduled"}
          </div>
        );
      },
    },
    {
      accessorKey: "last_execution_status",
      enableSorting: true,
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="pl-0 text-gray-700"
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
            {status?.toLowerCase() === "completed" ? (
              <>
                <CircleCheck size={14} className="text-success" />
                {status ? humanise(status) : "Completed"}
              </>
            ) : status?.toLowerCase() === "errored" ? (
              <>
                <TriangleAlert size={14} className="text-error" />
                {status ? humanise(status) : "Errored"}
              </>
            ) : status?.toLowerCase() === "running" ? (
              <>
                <Loader2
                  size={14}
                  className="text-secondary animate-spin"
                  strokeWidth={3}
                />
                {status ? humanise(status) : "Running"}
              </>
            ) : status?.toLowerCase() === "stopped" ? (
              <>
                <Pause size={14} className="text-text" />
                {status ? humanise(status) : "Stopped"}
              </>
            ) : (
              <>
                <NotStartedSvg className="w-3.5 h-3.5 text-gray-800" />
                {status ? humanise(status) : "Not Started"}
              </>
            )}
          </div>
        );
      },
    },
    {
      id: "action",
      header: () => <div className="pl-0 text-gray-700">Action</div>,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button
            className="p-2 hover:bg-gray-100 rounded border border-gray-100/90"
            onClick={() => setSelectedLog(row.original)}
          >
            <LogsSvg className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="px-6">
        <DataTable
          columns={columns}
          data={data?.data || []}
          isLoading={isLoading}
          searchPlaceholder="Search run logs"
          tableContentName="Run Logs"
          getRowId={(row: AutomationLog) => row.id}
          serverSidePaginationEnabled={true}
          pagination={{
            pageCount: Math.ceil((data?.pagination.totalCount || 0) / 10),
            currentPage: currentPage,
            onPageChange: setCurrentPage,
          }}
          searchEnabled={false}
        />
      </div>
      <LogViewerDialog
        isOpen={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        logs={logs?.logs || [{ text: "", isError: false }].slice(0, 0)}
      />
    </>
  );
}

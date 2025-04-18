import { ColumnDef } from "@tanstack/react-table";
import {
  ArrowUpDown,
  CircleCheck,
  TriangleAlert,
  Pause,
  Play,
  CalendarOff,
  Calendar,
  Square,
  MoreVertical,
  Settings2,
  Trash2,
} from "lucide-react";
import { DataTable } from "../ui/data-table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Switch } from "@/components/ui/switch";
import { Automation } from "@/hooks/data-fetching/useAutomation";
import {
  useWorkflowList,
  useUpdateWorkflowStatus,
  useDeleteWorkflowById,
  useDeleteWorkflows,
  useTriggerWorkflow,
  useCancelWorkflowExecution,
} from "@/hooks/data-fetching/useAutomation";
import { humanise } from "@/utilities/string";
import { Loader2 } from "lucide-react";
import NotStartedSvg from "../../../public/images/notStartedSvg";
import WorkflowAutomationSvg from "../../../public/images/workflowAutomationSvg";
import PausedScheduleSvg from "@/components/icons/paused-schedule-svg";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import DeleteDialog from "@/components/ui/deleteDialog";
import { Row } from "@tanstack/table-core";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQueryClient } from "@tanstack/react-query";

// Action Cell Component for individual row actions
const ActionsCell = ({ row }: { row: Row<Automation> }) => {
  const { toast } = useToast();
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const { mutateAsync: deleteWorkflow, isPending: isDeleting } =
    useDeleteWorkflowById();

  const workflow = row.original;

  if (!workflow) {
    return null;
  }

  const handleDelete = async () => {
    try {
      await deleteWorkflow(workflow.id);
      toast({
        title: "Automation deleted successfully",
      });
      setDeleteDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error while deleting",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              "h-8 w-8 p-0 opacity-0 group-hover:opacity-100",
              row.getIsSelected() && "opacity-100"
            )}
          >
            <span className="sr-only">Open menu</span>
            <MoreVertical className="h-4 w-4 text-text" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[160px]">
          <DropdownMenuItem
            onClick={() =>
              (window.location.href = `/dashboard/automation/${workflow.id}`)
            }
            className="gap-2"
          >
            <Settings2 />
            <span>Edit</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-error gap-2"
            onClick={() => {
              setDeleteDialogOpen(true);
              setIsDropdownOpen(false);
            }}
          >
            <Trash2 />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteDialog
        tableContentName="Automation"
        nameToDelete={workflow.name}
        isDeleteDialogOpen={isDeleteDialogOpen}
        setIsDeleteDialogOpen={setDeleteDialogOpen}
        handleDelete={handleDelete}
        isDeleting={isDeleting}
      />
    </>
  );
};

// Add a component for the action cell with execution functionality
function ActionCell({ row }: { row: Row<Automation> }) {
  const triggerWorkflow = useTriggerWorkflow();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const status = row.getValue("last_execution_status") as string;
  const automationId = row.original.id;
  const automationName = row.original.name;
  const isActive = row.original.status === "active";
  const isRunning = status?.toLowerCase() === "running";
  const isPending = triggerWorkflow.isPending;

  // Custom execution handler without using context
  const handleRunWorkflow = async () => {
    // Only prevent running if already running or pending
    if (isRunning || isPending) {
      return;
    }

    try {
      await triggerWorkflow.mutateAsync(automationId);

      // Refresh the workflow list to update status
      queryClient.invalidateQueries({ queryKey: ["workflows"] });

      // Show success toast
      toast({
        title: "Workflow execution started",
        description: `${automationName} is now running`,
      });
    } catch (error) {
      console.error("Failed to trigger workflow:", error);

      // Show error toast
      toast({
        title: "Failed to trigger workflow",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
        variant: "destructive",
      });
    }
  };

  // Import the hook at the top of the file
  const cancelExecution = useCancelWorkflowExecution();
  const [isCancelling, setIsCancelling] = useState(false);

  // Handle stop workflow
  const handleStopWorkflow = async () => {
    // Get the execution ID from the row data
    const executionId = row.original.workflow_execution_id;

    if (!executionId) {
      toast({
        title: "Error",
        description: "No active execution found for this workflow",
        variant: "destructive",
      });
      return;
    }

    setIsCancelling(true);
    try {
      await cancelExecution.mutateAsync(executionId);
      toast({
        title: "Success",
        description: "Workflow execution cancelled successfully",
      });
    } catch (error) {
      console.error("Error cancelling workflow:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to cancel workflow execution",
        variant: "destructive",
      });
    } finally {
      setIsCancelling(false);
    }
  };

  // Determine if any operation is in progress
  const isOperationInProgress = isPending || isCancelling;

  return (
    <Button
      variant="ghost"
      className="pl-0 text-gray-700 p-4 border border-gray-200 rounded-md"
      size="icon"
      onClick={isRunning ? handleStopWorkflow : handleRunWorkflow}
      disabled={isOperationInProgress} // Only disable during operations
      title={isRunning ? "Stop workflow" : "Run workflow"}
    >
      {isOperationInProgress ? (
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      ) : isRunning ? (
        <Square className="h-5 w-5 text-error" />
      ) : (
        <Play className="h-5 w-5" />
      )}
    </Button>
  );
}

export const columns: ColumnDef<Automation>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        className={cn(
          "mt-1 opacity-0 group-hover:opacity-100",
          table.getIsAllPageRowsSelected() && "opacity-100"
        )}
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className={cn(
          "mt-1 opacity-0 group-hover:opacity-100",
          row.getIsSelected() && "opacity-100"
        )}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="pl-0 text-gray-700"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Name
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <Link href={`/dashboard/automation/${row.original.id}`}>
        <div className="flex items-center gap-2">
          <WorkflowAutomationSvg width={16} height={16} className="text-text" />
          <span className="font-medium hover:underline hover:text-primary text-gray-900">
            {row.getValue("name")}
          </span>
        </div>
      </Link>
    ),
  },
  {
    accessorKey: "next_execution",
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

      return (
        <div className="flex items-center gap-2 text-text">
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
    header: () => <div className="pl-0 text-gray-700">Last Execution</div>,
    cell: ({ row }) => {
      const status = row.getValue("last_execution_status") as string;
      return (
        <div className="flex  text-text items-center gap-2">
          {status?.toLowerCase() === "completed" ? (
            <>
              <CircleCheck size={14} className="text-success" />
              {status ? humanise(status) : "Completed"}
            </>
          ) : status?.toLowerCase() === "error" ? (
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
          ) : status?.toLowerCase() === "cancelled" ? (
            <>
              <Pause size={14} className="text-text" />
              {status ? humanise(status) : "Cancelled"}
            </>
          ) : (
            <>
              <NotStartedSvg className="w-3.5 h-3.5 text-text" />
              {status ? humanise(status) : "Not Started"}
            </>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "last_modified",
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="pl-0 text-gray-700"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Last Modified
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const date = new Date(row.getValue("last_modified"));
      return (
        <div className="text-sm text-gray-700">
          {date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: () => <div className="pl-0 text-gray-700">Status</div>,
    cell: ({ row }) => {
      const workflow = row.original;
      const queryClient = useQueryClient();
      const { toast } = useToast();
      const updateWorkflowStatus = useUpdateWorkflowStatus(workflow.id);

      const handleStatusChange = async (checked: boolean) => {
        // Update local state immediately for responsive UI

        const newStatus = checked ? "active" : "inactive";
        try {
          await updateWorkflowStatus.mutateAsync({ status: newStatus });
          // Refresh the workflow list
          queryClient.invalidateQueries({ queryKey: ["workflows"] });
          toast({
            title: `Workflow ${
              checked ? "activated" : "deactivated"
            } successfully`,
            description: `${workflow.name} is now ${
              checked ? "active" : "inactive"
            }`,
          });
        } catch (error) {
          // Revert local state on error
          console.error("Error updating workflow status:", error);
          toast({
            title: "Failed to update workflow status",
            description:
              error instanceof Error
                ? error.message
                : "An unexpected error occurred",
            variant: "destructive",
          });
        }
      };

      return (
        <div className="flex items-center">
          <Switch
            checked={row.getValue("status") === "active"}
            onCheckedChange={handleStatusChange}
            disabled={updateWorkflowStatus.isPending}
          />
        </div>
      );
    },
  },
  {
    id: "action",
    header: () => <div className="pl-0 text-gray-700">Action</div>,
    cell: ({ row }) => <ActionCell row={row} />,
  },
  {
    id: "actions",
    cell: ({ row }) => <ActionsCell row={row} />,
  },
];

export function AutomationTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const { data, isLoading } = useWorkflowList({
    page: currentPage,
    pageSize: 10,
  });
  const { toast } = useToast();
  const { mutateAsync: deleteWorkflows, isPending: isDeleting } =
    useDeleteWorkflows();
  const { mutateAsync: deleteWorkflow } = useDeleteWorkflowById();

  const handleDelete = async (ids: string[]) => {
    try {
      // If only one item is selected, use the single delete API
      if (ids.length === 1) {
        await deleteWorkflow(ids[0]);
      } else {
        await deleteWorkflows({ workflow_ids: ids });
      }

      toast({
        title: `Automation${ids.length > 1 ? "s" : ""} deleted successfully`,
      });
    } catch (error) {
      toast({
        title: "Failed to delete automation",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
        variant: "destructive",
      });
    }
  };

  return (
    <div>
      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchPlaceholder="Search for automation"
        tableContentName="Automation"
        serverSidePaginationEnabled={true}
        pagination={{
          pageCount: Math.ceil((data?.pagination.totalCount || 0) / 10),
          currentPage: currentPage,
          onPageChange: setCurrentPage,
        }}
        handleDelete={handleDelete}
        isDeleting={isDeleting}
        getRowId={(row: Automation) => row.id}
      />
    </div>
  );
}

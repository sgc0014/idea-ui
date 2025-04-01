import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, CircleCheck, Loader2, TriangleAlert } from "lucide-react";
import { DataTable } from "../../ui/data-table";

import ActionsCell from "@/components/knowledge-base/knowledge-base-table/actions-cell";
import TypeCell from "@/components/knowledge-base/knowledge-base-table/type-cell";
import { Button } from "@/components/ui/button";
import DescriptionCell from "@/components/ui/table/description-cell";
import Cell from "@/components/ui/table/select-cell/cell";
import Header from "@/components/ui/table/select-cell/header";
import { KnowledgeBase, useBulkDeleteKnowledgeBase, useGetKnowledgeBaseManifest, useGetKnowledgeBases } from "@/hooks/data-fetching/useKnowledgebase";
import { toast } from "@/hooks/use-toast";
import { humanise } from "@/utilities/string";
import Link from "next/link";

export const columns: ColumnDef<KnowledgeBase>[] = [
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
        <Button
          className="pl-0 text-gray-700 hover:bg-transparent"
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-3">
          <Link href={`/dashboard/knowledge-base/${row.original.id}`}>
            <span className="hover:underline hover:text-primary text-text">{row.getValue("name")}</span>
          </Link>
        </div>
      );
    }
  },
  {
    accessorKey: "description",
    header: () => {
      return <span className="text-gray-700">Description</span>;
    },
    cell: ({ row }) => <DescriptionCell value={row.getValue("description")} />
  },
  {
    accessorKey: "status",
    header: () => {
      return <span className="text-gray-700">Status</span>;
    },
    cell: ({ row }) => {
      const status: string = row.getValue("status");
      return (
        <div className="inline-flex items-center font-medium text-sm text-text">
          {status.toLowerCase() === "processed" || status.toLowerCase() === "created" ? (
            <>
              <CircleCheck size={14} className="text-success mr-1" />
              {humanise(status)}
            </>
          ) : status.toLowerCase() === "error" || status.toLowerCase().includes("error") ? (
            <>
              <TriangleAlert size={14} className="text-error mr-1" />
              {humanise(status)}
            </>
          ) : (
            <>
              <Loader2 size={14} className="text-secondary mr-1 animate-spin" strokeWidth={3} />
              {humanise(status)}
            </>
          )}
        </div>
      );
    }
  },
  {
    accessorKey: "resource_types",
    header: () => {
      return <div className="text-gray-700">Type</div>;
    },
    cell: ({ row }) => <TypeCell types={row.getValue("resource_types")} />
  },
  {
    accessorKey: "updated_on",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          className="pl-0 text-gray-700 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Last Modified
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue("updated_on"));
      return (
        <div className="text-sm text-gray-700">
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
    id: "actions",
    cell: ({ row }) => <ActionsCell row={row} />
  }
];

interface KnowledgeBaseTableProps {
  onSelectionChange?: (selectedRows: KnowledgeBase[]) => void;
}

export function KnowledgeBaseTable({ onSelectionChange }: KnowledgeBaseTableProps) {
  const { data: knowledgebaseManifestData } = useGetKnowledgeBaseManifest();
  const { mutateAsync: bulkDelete, isPending: isDeleting } = useBulkDeleteKnowledgeBase();
  const { data: knowledgebasesData, isFetching } = useGetKnowledgeBases();

  const knowledgebases = knowledgebasesData?.data.knowledge_bases || [];

  console.log(knowledgebaseManifestData?.data, knowledgebasesData?.data);

  return (
    <DataTable
      columns={columns}
      data={knowledgebases}
      isLoading={isFetching}
      searchPlaceholder="Search for Knowledge Base"
      tableContentName="Knowledge Base"
      meta={{
        onSelectionChange: onSelectionChange || (() => {})
      }}
      handleDelete={async (ids: string[]) => {
        try {
          await bulkDelete({ kb_ids: ids });
          toast({
            title: "Knowledge Bases deleted successfully"
          });
        } catch (error) {
          toast({
            title: "Failed to delete Knowledge Bases",
            description: error instanceof Error ? error.message : "An unexpected error occurred",
            variant: "destructive"
          });
        }
      }}
      isDeleting={isDeleting}
      getRowId={(row: KnowledgeBase) => row.id}
    />
  );
}

import { Button } from "@/components/ui/button";
import DeleteDialog from "@/components/ui/deleteDialog";
import SearchComponent from "@/components/ui/search-component";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table/table";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { Row } from "@tanstack/table-core";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import React from "react";

interface DataTableProps<TData> {
  columns: ColumnDef<TData, any>[];
  data: TData[];
  isLoading?: boolean;
  searchPlaceholder?: string;
  tableContentName?: string;
  meta?: { onSelectionChange?: (selectedRows: TData[]) => void };
  handleDelete?: (ids: string[]) => Promise<void>;
  isDeleting?: boolean;
  getRowId?: (row: TData) => string;
  isDeleteDisabled?: (row: TData) => boolean;
  action?: React.ReactNode;
  serverSidePaginationEnabled?: boolean;
  pagination?: {
    pageCount: number;
    currentPage: number;
    onPageChange: (page: number) => void;
  };
  searchEnabled?: boolean;
}

export function DataTable<TData>({
  columns,
  data,
  isLoading,
  searchPlaceholder = "Search",
  tableContentName = "",
  meta,
  handleDelete = async () => {},
  isDeleting,
  getRowId = () => "",
  isDeleteDisabled = () => false,
  action,
  serverSidePaginationEnabled = false,
  pagination,
  searchEnabled = true,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [rowSelection, setRowSelection] = React.useState({});
  const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [tableData, setTableData] = React.useState(data);

  React.useEffect(() => {
    setTableData(data);
  }, [data]);

  const table = useReactTable({
    data: tableData,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      globalFilter,
      rowSelection,
    },
    meta,
    manualPagination: serverSidePaginationEnabled,
    pageCount: serverSidePaginationEnabled ? pagination?.pageCount : undefined,
  });

  const rowModels = table.getSelectedRowModel().rows;

  const selectedRows = React.useMemo(() => {
    return rowModels.map((row: Row<TData>) => row.original);
  }, [rowModels]);

  React.useEffect(() => {
    meta?.onSelectionChange?.(selectedRows);
  }, [selectedRows, meta]);

  const isAnyRowDeleteDisabled = selectedRows.some(isDeleteDisabled);

  return (
    <div>
      <div className="flex justify-between">
        {searchEnabled && (
          <div className="flex items-center flex-1 gap-4">
            <SearchComponent
              className="max-w-xl w-full"
              placeholder={searchPlaceholder}
              value={globalFilter}
              onChange={setGlobalFilter}
            />
            {action}
          </div>
        )}
        {selectedRows.length !== 0 && (
          <>
            <Button
              variant="outline"
              disabled={isAnyRowDeleteDisabled}
              className="text-error"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 />
              Delete
            </Button>
            <DeleteDialog
              tableContentName={tableContentName}
              handleDelete={() => {
                handleDelete(selectedRows.map((row) => getRowId(row))).then(
                  () => {
                    table.setRowSelection({});
                    setDeleteDialogOpen(false);
                  }
                );
              }}
              isDeleteDialogOpen={isDeleteDialogOpen}
              setIsDeleteDialogOpen={setDeleteDialogOpen}
              isDeleting={isDeleting}
            />
          </>
        )}
      </div>
      <div className="mt-10">
        <Table className="border-b">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                className="group"
                key={headerGroup.id}
                data-state={table.getIsAllPageRowsSelected() && "selectedAll"}
              >
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 2 }).map((_, index) => (
                <TableRow key={index}>
                  {columns.map((_, cellIndex) => (
                    <TableCell key={cellIndex}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  className="group"
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-text"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {serverSidePaginationEnabled ? (
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button
            className="hover:bg-transparent"
            variant="ghost"
            size="sm"
            onClick={() => pagination?.onPageChange(pagination.currentPage - 1)}
            disabled={pagination?.currentPage === 1}
          >
            <ChevronLeft />
            Previous
          </Button>
          <div className="border border-input bg-background-first py-1 px-3.5 rounded text-text">
            {pagination?.currentPage}
          </div>
          <Button
            className="hover:bg-transparent"
            variant="ghost"
            size="sm"
            onClick={() => pagination?.onPageChange(pagination.currentPage + 1)}
            disabled={pagination?.currentPage === pagination?.pageCount}
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button
            className="hover:bg-transparent"
            variant="ghost"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft />
            Previous
          </Button>
          <div className="border border-input bg-background-first py-1 px-3.5 rounded text-text">{`${
            table.getState().pagination.pageIndex + 1
          }`}</div>
          <Button
            className="hover:bg-transparent"
            variant="ghost"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Agent } from "@/hooks/data-fetching/useAgent";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable
} from "@tanstack/react-table";
import { Row } from "@tanstack/table-core";
import {ChevronLeft, ChevronRight, Search, Trash2} from "lucide-react";
import React from "react";

interface DataTableProps<TData extends Agent, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  searchPlaceholder?: string;
  tableContentName?: string;
  meta?: { onSelectionChange: (selectedRows: Agent[]) => void };
}

export function DataTable<TData extends Agent, TValue>({
  columns,
  data,
  isLoading,
  searchPlaceholder = "Search",
  tableContentName,
  meta
}: DataTableProps<TData, TValue>) {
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
      rowSelection
    },
    meta
  });

  const rowModels = table.getSelectedRowModel().rows;

  const selectedRows = React.useMemo(() => {
    return rowModels.map((row: Row<TData>) => row.original);
  }, [rowModels]);

  React.useEffect(() => {
    meta?.onSelectionChange?.(selectedRows);
  }, [selectedRows, meta]);

  const handleDelete = () => {
    const filteredData = tableData.filter((item) => !selectedRows.some((selected) => selected.id === item.id));

    setTableData(filteredData);
    setDeleteDialogOpen(false);
  };

  return (
    <div>
      <div className="flex justify-between">
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-6 w-6 text-text"/>
            <Input
              type="search"
              placeholder={searchPlaceholder}
              className="pl-11 rounded-full bg-transparent placeholder:text-sm"
              value={globalFilter ?? ""}
              onChange={(e) => setGlobalFilter(e.target.value)}
            />
          </div>
        <Dialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="text-error" onClick={() => setDeleteDialogOpen(true)}
                    disabled={!selectedRows.length}>
              <Trash2/>
              Delete
            </Button>
          </DialogTrigger>
          <DialogContent className="flex flex-col items-center w-96 p-0 py-4">
            <h3 className="text-lg font-semibold">Delete {tableContentName}?</h3>
            <p className="text-sm text-muted-foreground">Are you sure you want to delete the selected {tableContentName}(s)?</p>
            <div className="flex justify-end gap-2 mt-8">
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                Delete
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="mt-10">
        <Table className="border-b">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow className="group"
                        key={headerGroup.id}
                        data-state={table.getIsAllPageRowsSelected() && "selectedAll"}>

                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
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
                <TableRow className="group"
                  key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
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
        <div className="border border-input bg-background-first py-1 px-3.5 rounded text-text">{table.getPageCount()}</div>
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
    </div>
  );
}

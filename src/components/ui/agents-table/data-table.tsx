import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
import { ChevronLeft, ChevronRight, SearchIcon, Trash2 } from "lucide-react";
import React from "react";
import { Agent } from "@/hooks/data-fetching/useAgent";
import { Row } from "@tanstack/table-core";
import {Dialog, DialogContent, DialogTrigger} from "@/components/ui/dialog";

interface DataTableProps<TData extends Agent, TValue> {
  columns: ColumnDef<TData, TValue>[],
  data: TData[],
  isLoading?: boolean,
  searchPlaceholder?: string,
  meta?: { onSelectionChange: (selectedRows: Agent[]) => void }
}

export function DataTable<TData extends Agent, TValue>({
                                           columns,
                                           data,
                                           isLoading,
                                           searchPlaceholder = "Search",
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

  const handleDeleteAgents = () => {
    const filteredData = tableData.filter(
      (agent) => !selectedRows.some((selected) => selected.id === agent.id)
    );

    setTableData(filteredData);
    setDeleteDialogOpen(false);
  };

  return (
    <div>
      <div className="flex justify-between">
        <div className="flex items-center gap-2 border border-input w-full max-w-xl rounded-full h-10 px-2">
          <SearchIcon/>
          <Input
            placeholder={searchPlaceholder}
            value={globalFilter ?? ""}
            onChange={(event) => setGlobalFilter(event.target.value)}
            className="border-none focus-visible:ring-0 focus-visible:ring-offset-0 p-0 px-0.5 h-auto w-full"
          />
        </div>
        <Dialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="text-error"
              onClick={() => setDeleteDialogOpen(true)}
              disabled={!selectedRows.length}
            >
              <Trash2 />
              Delete
            </Button>
          </DialogTrigger>
          <DialogContent  className="flex flex-col items-center w-96 p-0 py-4">
            <h3 className="text-lg font-semibold">Delete Agent?</h3>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete the selected agent(s)?
            </p>
            <div className="flex justify-end gap-2 mt-8">
              <Button variant="outline"  onClick={() => setDeleteDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteAgents}>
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
              <TableRow key={headerGroup.id}>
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
              Array.from({length: 2}).map((_, index) => (
                <TableRow key={index}>
                  {columns.map((_, cellIndex) => (
                    <TableCell key={cellIndex}>
                      <Skeleton className="h-6 w-full"/>
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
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
          className="text-gray-400 hover:bg-transparent"
          variant="ghost"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <ChevronLeft/>
          Previous
        </Button>
        <div className="border border-input bg-background py-1 px-3 rounded">{table.getPageCount()}</div>
        <Button
          className="text-gray-400 hover:bg-transparent"
          variant="ghost"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
          <ChevronRight/>
        </Button>
      </div>
    </div>
  );
}

import * as React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical, Settings2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Agent, useDeleteAgent } from "@/hooks/data-fetching/useAgent";
import { Row } from "@tanstack/table-core";
import { cn } from "@/lib/utils";
import DeleteDialog from "@/components/ui/deleteDialog";

const ActionsCell = ({row}: {row: Row<Agent>})  => {
  const { toast } = useToast();
  const { mutate: deleteAgent } = useDeleteAgent();

  // const { mutate: updateAgent } = useUpdateAgent();
  const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);


  const agent = row.original;

  if (!agent) {
    return null;
  }

  const handleDelete = () => {
    {
      deleteAgent(agent.id, {
        onSuccess: () => {
          toast({
            title: "Success",
            description: "Agent deleted successfully"
          });
        },
        onError: (error: Error) => {
          toast({
            title: "Error",
            description: error.message,
            variant: "destructive"
          });
        }
      });
    }
  };

  const handleEdit = () => {
    // Implement edit functionality
    console.log("Edit agent:", agent.id);
  };

  return (
    <>
      <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost"
                  className={cn("h-8 w-8 p-0 opacity-0 group-hover:opacity-100", row.getIsSelected() && "opacity-100")}
          >
            <span className="sr-only">Open menu</span>
            <MoreVertical className="h-4 w-4 text-text"/>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[160px]">
          <DropdownMenuItem onClick={handleEdit} className="gap-2">
            <Settings2/>
            <span>Edit</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator/>
          <DropdownMenuItem
            className="text-destructive gap-2"
            onClick={() => {
              setDeleteDialogOpen(true);
              setIsDropdownOpen(false)}}
          >
            <Trash2/>
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteDialog
        tableContentName="Agent"
        nameToDelete={agent.name}
        isDeleteDialogOpen={isDeleteDialogOpen}
        setIsDeleteDialogOpen={setDeleteDialogOpen}
        handleDelete={handleDelete}
      />
    </>
  );
};

export default ActionsCell;
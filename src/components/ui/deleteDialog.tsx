import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface Props {
  tableContentName: string;
  nameToDelete?: string;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (isOpen: boolean) => void;
  handleDelete: () => Promise<void> | void;
  isDeleting?: boolean;
}

const DeleteDialog = ({ isDeleteDialogOpen, tableContentName, nameToDelete, setIsDeleteDialogOpen, handleDelete, isDeleting }: Props) => {
  return (
    <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
      <DialogContent className="flex flex-col items-center w-96  px-2 py-6">
        <DialogTitle>Delete {tableContentName}?</DialogTitle>
        <p className="text-sm text-muted-foreground text-center">
          Are you sure you want to delete the
          {nameToDelete ? (
            <p className="font-bold">
              {nameToDelete} <span className="font-medium">?</span>
            </p>
          ) : (
            ` selected ${tableContentName.toLowerCase()}(s) ?`
          )}
        </p>
        <div className="flex justify-end gap-2 mt-8">
          <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} isLoading={isDeleting}>
            Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteDialog;

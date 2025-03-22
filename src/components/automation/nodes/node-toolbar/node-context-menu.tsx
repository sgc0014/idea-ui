import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Maximize2, Edit, Copy } from "lucide-react";

interface NodeContextMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  onRename: () => void;
  onDuplicate: () => void;
  selectedOption?: string;
}

export function NodeContextMenu({
  isOpen,
  onClose,
  onOpen,
  onRename,
  onDuplicate,
  selectedOption,
}: NodeContextMenuProps) {
  if (!isOpen) return null;

  return (
    <div className="bg-white rounded-md shadow-sm border border-gray-200 w-[202px] z-50">
      <Button
        variant="ghost"
        className={cn(
          "w-full flex items-center gap-2 justify-start px-3 py-1.5 text-sm font-normal",
          selectedOption === "open" && "bg-[#EEEFF2]"
        )}
        onClick={onOpen}
      >
        <Maximize2 className="h-4 w-4" />
        Open
      </Button>
      <Button
        variant="ghost"
        className={cn(
          "w-full flex items-center gap-2 justify-start px-3 py-1.5 text-sm font-normal",
          selectedOption === "rename" && "bg-[#EEEFF2]"
        )}
        onClick={onRename}
      >
        <Edit className="h-4 w-4" />
        Rename
      </Button>
      <Button
        variant="ghost"
        className={cn(
          "w-full flex items-center gap-2 justify-start px-3 py-1.5 text-sm font-normal",
          selectedOption === "duplicate" && "bg-[#EEEFF2]"
        )}
        onClick={onDuplicate}
      >
        <Copy className="h-4 w-4" />
        Duplicate
      </Button>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Trash2, MoreHorizontal } from "lucide-react";

interface NodeToolbarProps {
  onDelete: () => void;
  onOpenMenu: () => void;
  nodeType: string;
}

export function NodeToolbar({
  nodeType,
  onDelete,
  onOpenMenu,
}: NodeToolbarProps) {
  return (
    <div className="absolute -top-10 right-1 bg-transparent  flex items-center gap-2 p-1 opacity-0 transition-opacity group-hover:opacity-100">
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 hover:bg-gray-100 border border-gray-300"
        onClick={onDelete}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 hover:bg-gray-100 border border-gray-300"
        onClick={onOpenMenu}
      >
        <MoreHorizontal className="h-4 w-4" />
      </Button>
    </div>
  );
}

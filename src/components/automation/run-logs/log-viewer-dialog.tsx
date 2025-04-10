import { Dialog, DialogContent } from "@/components/ui/dialog";
import { LogsRenderer } from "@/components/ui/logs-renderer/logs-renderer";

interface LogViewerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  logs: string[];
}

export function LogViewerDialog({
  isOpen,
  onClose,
  logs,
}: LogViewerDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="m-[2px] max-w-[calc(100vw-4px)] h-[calc(100vh-4px)] p-0">
        <LogsRenderer logs={logs} />
      </DialogContent>
    </Dialog>
  );
}

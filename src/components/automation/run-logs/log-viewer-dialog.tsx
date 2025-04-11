import { Dialog, DialogContent } from "@/components/ui/dialog";
import { LogsRenderer } from "@/components/ui/logs-renderer/logs-renderer";
import { Header } from "@/components/ui/header";
import { Button } from "@/components/ui/button";
import CollapseSvg from "../../../../public/images/collapseSvg";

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
  const headerContent = (
    <Header
      start={
        <span className="text-sm font-medium text-gray-300">
          Execution Logs
        </span>
      }
      end={
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="hover:bg-gray-700 bg-gray-800"
        >
          <CollapseSvg className="h-4 w-4 text-gray-300" />
        </Button>
      }
      className="px-4 py-3 bg-logsBackground border-none"
    />
  );
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="m-0 max-w-[calc(100vw-40px)] h-[calc(100vh-40px)] p-0 bg-logsBackground border-none">
        <LogsRenderer logs={logs} onClose={onClose} header={headerContent} />
      </DialogContent>
    </Dialog>
  );
}

import { LogsRenderer } from "@/components/ui/logs-renderer/logs-renderer";
import { useExecutionLogs } from "@/hooks/data-fetching/useAutomationLogs";
import { SidePanel } from "@/components/ui/side-panel";
import { Square, X } from "lucide-react";
import { Header } from "@/components/ui/header";
import { Button } from "@/components/ui/button";
import ExpandSvg from "../../../../public/images/expandSvg";
import { LogViewerDialog } from "../run-logs/log-viewer-dialog";
import { useState } from "react";

interface ExecutionProgressPanelProps {
  isOpen: boolean;
  executionId: string | null;
  onClose: () => void;
}

export function ExecutionProgressPanel({
  isOpen,
  executionId,
  onClose,
}: ExecutionProgressPanelProps) {
  const [showLogViewer, setShowLogViewer] = useState(false);
  const { data: data } = useExecutionLogs(
    executionId,
    !!executionId && isOpen,
    2000
  );

  const headerContent = (
    <div className="flex w-full items-center justify-between border-b border-gray-200 pb-1">
      <div className="flex items-center gap-2">
        <p className="text-sm font-medium">Test Progress</p>
      </div>
      {data?.executionStatus === "running" ? (
        <div className="p-1 border border-gray-200 rounded-md cursor-pointer">
          <Square className="w-4 h-4 text-text font-bold" onClick={onClose} />
        </div>
      ) : (
        <X className="w-4 h-4 text-text cursor-pointer" onClick={onClose} />
      )}
    </div>
  );

  return (
    <>
      <SidePanel
        isOpen={isOpen}
        onClose={onClose}
        title=""
        headerContent={headerContent}
        height="285px"
        width="360px"
        className="bg-background-first dark:bg-background-first sm:mt-24 h-80 md:h-96 lg:h-1/2"
        titleClassName="text-sm font-medium"
        contentClassName="h-[calc(335px-65px)] p-4"
        showBackdrop={false}
      >
        <div className="bg-gray-100 rounded-md p-2 flex flex-col gap-2">
          <p className="text-sm font-medium">Run Log</p>
          <LogsRenderer
            logs={data?.logs || []}
            autoScroll={true}
            className="h-[145px]"
            logsClassName="text-[8px]"
            floatingContent={
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowLogViewer(true)}
                className="hover:bg-background-hover bg-background-first"
              >
                <ExpandSvg className="h-2 w-2 text-text" />
              </Button>
            }
          />
        </div>
      </SidePanel>

      <LogViewerDialog
        isOpen={showLogViewer}
        onClose={() => setShowLogViewer(false)}
        logs={data?.logs || []}
      />
    </>
  );
}

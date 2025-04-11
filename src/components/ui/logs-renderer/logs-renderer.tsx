import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Header } from "@/components/ui/header";
import CollapseSvg from "../../../../public/images/collapseSvg";
import { Button } from "@/components/ui/button";

interface LogsRendererProps {
  logs: Array<{ text: string; isError: boolean }>;
  header?: React.ReactNode;
  className?: string;
  logsClassName?: string;
  autoScroll?: boolean;
  onClose?: () => void;
}

export function LogsRenderer({
  logs,
  header,
  className,
  logsClassName,
  autoScroll = true,
  onClose,
}: LogsRendererProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);

  useEffect(() => {
    if (!autoScroll || !scrollRef.current || !isAtBottom || isUserScrolling)
      return;

    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs, autoScroll, isAtBottom, isUserScrolling]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const isBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 1;

    setIsAtBottom(isBottom);
    setIsUserScrolling(!isBottom);
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {header}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className={cn(
          "flex-1 overflow-auto p-4 bg-logsBackground",
          "font-mono text-sm text-gray-300",
          "[&::-webkit-scrollbar]:w-2",
          "[&::-webkit-scrollbar-thumb]:rounded-lg",
          "[&::-webkit-scrollbar-thumb]:bg-gray-600",
          "[&::-webkit-scrollbar-track]:bg-transparent"
        )}
      >
        <pre className={cn("whitespace-pre-wrap", logsClassName)}>
          {logs.map((log, index) => (
            <div
              key={index}
              className={cn("py-1", log.isError && "text-red-500")}
            >
              {log.text}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

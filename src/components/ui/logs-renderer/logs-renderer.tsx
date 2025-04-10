import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface LogsRendererProps {
  logs: string[];
  header?: React.ReactNode;
  className?: string;
  autoScroll?: boolean;
}

export function LogsRenderer({
  logs,
  header,
  className,
  autoScroll = true,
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
      {header && (
        <div className="flex-none px-4 py-2 border-b border-border">
          {header}
        </div>
      )}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className={cn(
          "flex-1 overflow-auto p-4 bg-[#1b1b1b]",
          "font-mono text-sm text-gray-300",
          "[&::-webkit-scrollbar]:w-2",
          "[&::-webkit-scrollbar-thumb]:rounded-lg",
          "[&::-webkit-scrollbar-thumb]:bg-gray-600",
          "[&::-webkit-scrollbar-track]:bg-transparent"
        )}
      >
        <pre className="whitespace-pre-wrap">
          {logs.map((log, index) => (
            <div key={index} className="py-1">
              {log}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

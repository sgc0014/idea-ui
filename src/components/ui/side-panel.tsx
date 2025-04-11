import { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Position = "left" | "right" | "top" | "bottom";

interface SidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  position?: Position;
  width?: string;
  height?: string;
  showBackdrop?: boolean;
  title?: string;
  headerContent?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
  hideCloseButton?: boolean;
  contentClassName?: string;
  titleClassName?: string;
}

export function SidePanel({
  isOpen,
  onClose,
  position = "right",
  width = "400px",
  height = "100vh",
  showBackdrop = true,
  title,
  headerContent,
  className,
  children,
  hideCloseButton = true,
  contentClassName,
  titleClassName,
}: SidePanelProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const getTransformStyle = (pos: Position) => {
    switch (pos) {
      case "left":
        return isOpen ? "translate-x-0" : "-translate-x-full";
      case "right":
        return isOpen ? "translate-x-0" : "translate-x-full";
      case "top":
        return isOpen ? "translate-y-0" : "-translate-y-full";
      case "bottom":
        return isOpen ? "translate-y-0" : "translate-y-full";
    }
  };

  const getPositionStyles = (pos: Position) => {
    switch (pos) {
      case "left":
        return "left-0 top-0";
      case "right":
        return "right-0 top-0";
      case "top":
        return "top-0 left-0";
      case "bottom":
        return "bottom-0 left-0";
    }
  };

  return (
    <>
      {showBackdrop && (
        <div
          className={cn(
            "fixed inset-0 bg-black/20 z-40 transition-opacity duration-300",
            isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
          onClick={onClose}
        />
      )}

      <div
        className={cn(
          "fixed inset-0 z-50 flex items-start justify-end mt-1",
          !isOpen && "pointer-events-none"
        )}
      >
        <div
          style={{
            width: position === "top" || position === "bottom" ? "100%" : width,
            height:
              position === "left" || position === "right" ? height : height,
          }}
          className={cn(
            "bg-background-first",
            "transform transition-transform duration-300 ease-in-out",
            "border shadow-lg rounded-l-lg",
            position === "right" && "border-l",
            position === "left" && "border-r",
            position === "top" && "border-b",
            position === "bottom" && "border-t",
            getTransformStyle(position),
            className
          )}
        >
          {(title || headerContent) && (
            <div className="flex items-center w-full justify-between p-4">
              {title && (
                <h2 className={cn("text-lg font-semibold", titleClassName)}>
                  {title}
                </h2>
              )}
              {headerContent}
              {!hideCloseButton && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="hover:bg-background-hover"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}

          <div
            className={cn(
              "h-[calc(100%-65px)] overflow-y-auto",
              contentClassName
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </>
  );
}

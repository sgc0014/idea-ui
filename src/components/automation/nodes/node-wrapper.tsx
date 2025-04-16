import { memo, useState, useEffect, useRef } from "react";
import { useAutomationConfiguration } from "@/hooks/use-automation-configuration";
import { useReactFlow } from "@xyflow/react";
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip";
import { TriangleAlert } from "lucide-react";

interface NodeWrapperProps {
  children: React.ReactNode;
  nodeId: string;
  isHandler?: boolean;
}

export const NodeWrapper = memo(
  ({ children, nodeId, isHandler }: NodeWrapperProps) => {
    const { getNodeValidationState, validateNodeConnections } =
      useAutomationConfiguration();
    const { getNode } = useReactFlow();
    const [alertTopPosition, setAlertTopPosition] = useState(7);
    const nodeRef = useRef<HTMLDivElement>(null);

    const node = getNode(nodeId);
    const isConfigValid = getNodeValidationState(nodeId);
    const connectionValidation = validateNodeConnections(nodeId, node?.data);
    const isValid = isConfigValid && connectionValidation.isValid;

    // Update the alert position based on node height
    useEffect(() => {
      if (!nodeRef.current) return;

      const updateAlertPosition = () => {
        // Try to find the node element by different approaches
        const nodeElement =
          nodeRef.current?.querySelector('[class*="rounded-lg"]') ||
          nodeRef.current?.querySelector(".action-node") ||
          nodeRef.current?.querySelector(".trigger-node") ||
          nodeRef.current?.querySelector(".iterate-node");

        if (nodeElement) {
          const nodeHeight = nodeElement.clientHeight;
          if (nodeHeight) {
            const newPosition = nodeHeight / 2 - 8;
            setAlertTopPosition(newPosition);
          }
        }
      };

      updateAlertPosition();

      const observer = new MutationObserver(updateAlertPosition);
      observer.observe(nodeRef.current, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class"],
      });

      return () => {
        observer.disconnect();
      };
    }, [node]);

    return (
      <div className="relative group" ref={nodeRef}>
        {children}
        {!isHandler && !isValid && (
          <Tooltip
            message={
              <p>
                {[
                  ...connectionValidation.errors,
                  !isConfigValid ? "Invalid Node Configuration" : "",
                ].join(",\n")}
              </p>
            }
            side="bottom"
            className="absolute top-0 left-20 bg-red-500 w-40"
            arrowClassName="fill-red-500"
          >
            <TooltipTrigger>
              <div
                className="absolute right-3 cursor-help flex items-center justify-center"
                style={{ top: `${alertTopPosition}px` }}
              >
                <TriangleAlert className="w-4 h-4 text-error" />
              </div>
            </TooltipTrigger>
          </Tooltip>
        )}
      </div>
    );
  }
);

NodeWrapper.displayName = "NodeWrapper";

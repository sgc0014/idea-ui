import { memo } from "react";
import { useAutomationConfiguration } from "@/hooks/use-automation-configuration";
import { useReactFlow } from "@xyflow/react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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

    const node = getNode(nodeId);
    const isConfigValid = getNodeValidationState(nodeId);
    const connectionValidation = validateNodeConnections(nodeId, node?.data);
    const isValid = isConfigValid && connectionValidation.isValid;

    return (
      <div className="relative group">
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
              <div className="absolute top-7 right-2 cursor-help">
                <img
                  src="/images/warning.svg"
                  alt="warning"
                  className="w-4 h-4"
                />
              </div>
            </TooltipTrigger>
          </Tooltip>
        )}
      </div>
    );
  }
);

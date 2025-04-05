import { memo } from "react";
import { useAutomationConfiguration } from "@/hooks/use-automation-configuration";
import { useReactFlow } from "@xyflow/react";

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
          <div
            className="absolute top-7 right-2 cursor-help"
            title={connectionValidation.errors.join("\n")}
          >
            <img src="/images/warning.svg" alt="warning" className="w-4 h-4" />
          </div>
        )}
      </div>
    );
  }
);

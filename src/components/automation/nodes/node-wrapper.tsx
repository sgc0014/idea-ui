import { memo, useEffect } from "react";
import { useAutomationConfiguration } from "@/hooks/use-automation-configuration";

interface NodeWrapperProps {
  children: React.ReactNode;
  nodeId: string;
  isHandler?: boolean;
}

export const NodeWrapper = memo(
  ({ children, nodeId, isHandler }: NodeWrapperProps) => {
    const { getNodeValidationState, nodeValidationStates } =
      useAutomationConfiguration();
    const isValid = getNodeValidationState(nodeId);

    return (
      <div className="relative">
        {children}
        {!isHandler && !isValid && (
          <div className="absolute top-2 right-2">
            <img src="/images/warning.svg" alt="warning" className="w-4 h-4" />
          </div>
        )}
      </div>
    );
  }
);

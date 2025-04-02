import { useState, useEffect } from "react";
import { useAutomation } from "@/contexts/automation-context";

interface UseAutomationConfigurationProps {
  nodeData: any;
  onChange: (values: any, isValid: boolean) => void;
}

export function useAutomationConfiguration({
  nodeData,
  onChange,
}: UseAutomationConfigurationProps) {
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [isValid, setIsValid] = useState(false);
  const { selectedNode } = useAutomation();

  const handleFormChange = (values: any, valid: boolean) => {
    setFormValues(values);
    setIsValid(valid);
    onChange(values, valid);
  };

  const handlePathUpdate = (pathId: string, values: any) => {
    const updatedValues = {
      ...formValues,
      paths: (formValues.paths || []).map((path: any) =>
        path.id === pathId ? { ...path, ...values } : path
      ),
    };
    setFormValues(updatedValues);
    onChange(updatedValues, isValid);
  };

  const getNodeType = () => {
    const type = nodeData?.component_type?.toLowerCase();
    if (type === "trigger") return "scheduler";
    if (type === "conditional router") return "conditional-router";
    return "default";
  };

  return {
    formValues,
    isValid,
    nodeType: getNodeType(),
    handleFormChange,
    handlePathUpdate,
  };
}

import { useState, useEffect } from "react";
import { useAutomation } from "@/contexts/automation-context";

interface UseAutomationConfigurationProps {
  nodeData: any;
  onChange: (values: any, isValid: boolean) => void;
}

export function useAutomationConfiguration() {
  const [nodeConfigurations, setNodeConfigurations] = useState<
    Record<string, any>
  >({});
  const [nodeValidationStates, setNodeValidationStates] = useState<
    Record<string, boolean>
  >({});

  const compileConfiguration = (nodeData: any, currentValues: any) => {
    const type = nodeData?.component_type?.toLowerCase();

    if (type === "trigger") {
      return {
        predefined_properties: [
          {
            id: "schedule",
            value: currentValues.schedule,
          },
        ],
      };
    }

    if (type === "conditional router") {
      return {
        predefined_properties: [
          {
            id: "output_edges",
            extendable_component_properties: currentValues.paths?.map(
              (path: any) => ({
                id: path.input_edge_id,
                value: path.name,
                input_edge_condition: path.conditions.input_edge_condition,
                input_edge_value: path.conditions.input_edge_value,
              })
            ),
          },
        ],
      };
    }

    return {
      predefined_properties: nodeData.predefined_properties
        .filter((prop: any) => prop.is_required)
        .map((prop: any) => ({
          id: prop.id,
          value: currentValues[prop.id],
        })),
    };
  };

  const validateConfiguration = (nodeData: any, compiledConfig: any) => {
    const type = nodeData?.component_type?.toLowerCase();

    if (type === "trigger") {
      return !!compiledConfig.predefined_properties?.find(
        (prop: any) => prop.id === "schedule" && prop.value
      );
    }

    if (type === "conditional router") {
      const edges = compiledConfig.predefined_properties?.find(
        (prop: any) => prop.id === "output_edges"
      )?.extendable_component_properties;

      return edges?.every(
        (edge: any) =>
          edge.id &&
          edge.value &&
          edge.input_edge_condition &&
          edge.input_edge_value
      );
    }

    const requiredProps = nodeData.predefined_properties
      .filter((prop: any) => prop.is_required)
      .map((prop: any) => prop.id);

    return requiredProps.every((propId: string) =>
      compiledConfig.predefined_properties?.some(
        (prop: any) => prop.id === propId && prop.value
      )
    );
  };

  const updateNodeConfiguration = (nodeId: string, config: any) => {
    setNodeConfigurations((prev) => ({
      ...prev,
      [nodeId]: config,
    }));

    // Validate and update validation state
    const nodeData = config.nodeData;
    const compiledConfig = compileConfiguration(nodeData, config.values);
    const isValid = validateConfiguration(nodeData, compiledConfig);

    setNodeValidationStates((prev) => ({
      ...prev,
      [nodeId]: isValid,
    }));
  };

  const getNodeValidationState = (nodeId: string) => {
    return nodeValidationStates[nodeId] || false;
  };

  const getCompiledNodeConfiguration = (nodeId: string) => {
    const config = nodeConfigurations[nodeId];
    if (!config) return null;
    return compileConfiguration(config.nodeData, config.values);
  };

  return {
    updateNodeConfiguration,
    getNodeValidationState,
    getCompiledNodeConfiguration,
  };
}

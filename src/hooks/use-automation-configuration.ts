import { useState } from "react";
import { useAutomation } from "@/contexts/automation-context";

export function useAutomationConfiguration() {
  const { nodeValidationStates, updateNodeValidation } = useAutomation();
  const [nodeConfigurations, setNodeConfigurations] = useState<
    Record<string, any>
  >({});

  const compileConfiguration = (nodeData: any, currentValues: any) => {
    console.log(
      "node validation status current values",
      nodeData,
      currentValues
    );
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

    if (type === "conditional router" || type === "ai-router") {
      return {
        predefined_properties: [
          {
            id: "output_edges",
            extendable_component_properties: currentValues.paths?.map(
              (path: any) => ({
                id: path.input_edge_id,
                name: path.name,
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
          edge.name &&
          edge.input_edge_condition &&
          edge.input_edge_value
      );
    }

    if (type === "ai-router") {
      const edges = compiledConfig.predefined_properties?.find(
        (prop: any) => prop.id === "output_edges"
      )?.extendable_component_properties;

      return (
        edges?.length >= 2 &&
        edges?.every(
          (edge: any) =>
            edge.id &&
            edge.name &&
            edge.input_edge_condition &&
            edge.input_edge_value
        )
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

    const nodeData = config.nodeData;
    const compiledConfig = compileConfiguration(nodeData, config.values);
    const isValid = validateConfiguration(nodeData, compiledConfig);

    updateNodeValidation(nodeId, isValid);
  };

  const getNodeValidationState = (nodeId: string) => {
    return nodeValidationStates[nodeId] ?? false;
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

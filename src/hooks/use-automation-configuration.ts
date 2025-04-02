import { useState } from "react";

export function useAutomationConfiguration() {
  const [nodeConfigurations, setNodeConfigurations] = useState<
    Record<string, any>
  >({});
  const [nodeValidationStates, setNodeValidationStates] = useState<
    Record<string, boolean>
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

    if (type === "conditional router") {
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
    console.log("node validation status compiled config", compiledConfig);
    const isValid = validateConfiguration(nodeData, compiledConfig);
    console.log("node validation status is valid", isValid);
    setNodeValidationStates((prev) => ({
      ...prev,
      [nodeId]: isValid,
    }));
  };

  const getNodeValidationState = (nodeId: string) => {
    console.log(
      "node validation status",
      nodeValidationStates,
      nodeValidationStates[nodeId]
    );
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

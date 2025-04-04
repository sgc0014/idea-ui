import { useState } from "react";
import { useAutomation } from "@/contexts/automation-context";

export function useAutomationConfiguration() {
  const { nodeValidationStates, updateNodeValidation } = useAutomation();
  const [nodeConfigurations, setNodeConfigurations] = useState<
    Record<string, any>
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

    if (type === "ai prompt" || type === "static prompt") {
      return {
        predefined_properties: nodeData.predefined_properties
          .filter((prop: any) => prop.is_required)
          .map((prop: any) => {
            if (prop.id === "parameterized_brackets") {
              return {
                id: prop.id,
                extendable_component_properties: (
                  currentValues[prop.id] || []
                ).map((val: any) => {
                  return {
                    id: val.id,
                    name: val.name,
                    value: val.value,
                    prompt: val.prompt,
                  };
                }),
              };
            }
            return {
              id: prop.id,
              value: currentValues[prop.id],
            };
          }),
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
      return compiledConfig.predefined_properties?.some(
        (prop: any) => prop.id === "schedule" && prop.value
      );
    }

    if (type === "conditional router" || type === "ai-router") {
      const edges =
        compiledConfig.predefined_properties?.[0]
          ?.extendable_component_properties;
      return edges?.every(
        (edge: any) =>
          edge.name && edge.input_edge_condition && edge.input_edge_value
      );
    }

    if (type === "ai prompt" || type === "static prompt") {
      // Check if all required properties are present and valid
      return compiledConfig.predefined_properties?.every((prop: any) => {
        // Special validation for parameterized brackets
        if (prop.id === "parameterized_brackets") {
          const connectors = prop.extendable_component_properties || [];
          // Validate that we have at least one connector and all connectors have required fields
          return (
            connectors.length > 0 &&
            connectors.every(
              (connector: any) =>
                connector.id &&
                connector.name &&
                connector.value &&
                connector.prompt
            )
          );
        }
        // For other properties, just check if they have a value
        return (
          prop.value !== undefined && prop.value !== null && prop.value !== ""
        );
      });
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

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
        predefined_properties: nodeData.predefined_properties.map(
          (prop: any) => {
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
          }
        ),
      };
    }

    return {
      predefined_properties: nodeData.predefined_properties.map(
        (prop: any) => ({
          id: prop.id,
          value: currentValues[prop.id],
        })
      ),
    };
  };

  const validateConfiguration = (nodeData: any, compiledConfig: any) => {
    const type = nodeData?.component_type?.toLowerCase();
    // First check if all required fields have values
    const requiredProps = nodeData.predefined_properties
      .filter((prop: any) => prop.is_required)
      .map((prop: any) => prop.id);

    // Then check specific node type validations
    if (type === "trigger") {
      return compiledConfig.predefined_properties?.some(
        (prop: any) => prop.id === "schedule" && prop.value
      );
    }

    if (type === "conditional router") {
      // Get the paths from the compiled config
      console.log("compiledConfig compiledConfigfff", compiledConfig);
      const paths = compiledConfig.predefined_properties?.find(
        (prop: any) => prop.id === "output_edges"
      )?.extendable_component_properties;

      return (
        paths?.length >= 2 &&
        paths?.every(
          (path: any) =>
            path.name &&
            path.input_edge_condition &&
            path.input_edge_value &&
            path.id
        )
      );
    }

    if (type === "ai-router") {
      const edges = compiledConfig.predefined_properties?.find(
        (prop: any) => prop.id === "output_edges"
      )?.extendable_component_properties;

      return (
        edges?.length >= 1 &&
        edges?.every(
          (edge: any) =>
            edge.id &&
            edge.name &&
            edge.input_edge_condition &&
            edge.input_edge_value
        )
      );
    }

    if (type === "ai prompt" || type === "static prompt") {
      return compiledConfig.predefined_properties?.every((prop: any) => {
        if (prop.id === "parameterized_brackets") {
          const connectors = prop.extendable_component_properties || [];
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
        return prop.is_required
          ? prop.value !== undefined && prop.value !== null && prop.value !== ""
          : true;
      });
    }

    const hasAllRequiredFields = requiredProps.every((propId: string) =>
      compiledConfig.predefined_properties?.some(
        (prop: any) =>
          prop.id === propId &&
          prop.value !== undefined &&
          prop.value !== null &&
          prop.value !== ""
      )
    );
    return hasAllRequiredFields;
  };

  const updateNodeConfiguration = (nodeId: string, config: any) => {
    setNodeConfigurations((prev) => ({
      ...prev,
      [nodeId]: config,
    }));

    const nodeData = config.nodeData;
    const compiledConfig = compileConfiguration(nodeData, config.values);
    console.log("compiledConfig", compiledConfig, config);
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

import { useState } from "react";
import { useAutomation } from "@/contexts/automation-context";
import { useReactFlow } from "@xyflow/react";

interface NodeValidationState {
  isValid: boolean;
  errors: string[];
}

export function useAutomationConfiguration() {
  const { nodeValidationStates, updateNodeValidation, updateWorkflowConfig } =
    useAutomation();
  const { getNodes, getEdges } = useReactFlow();
  const [nodeConfigurations, setNodeConfigurations] = useState<
    Record<string, any>
  >({});
  // Flag to prevent infinite recursion
  const [isTraversing, setIsTraversing] = useState(false);

  const compileConfiguration = (nodeData: any, currentValues: any) => {
    const type = nodeData?.component_type?.toLowerCase();

    if (type === "trigger") {
      // For trigger nodes, extract all schedule-related properties from currentValues
      const properties = [];

      // Add schedule property
      if (currentValues.schedule) {
        properties.push({
          id: "schedule",
          value: currentValues.schedule,
        });
      }

      // Add schedule_type property
      if (currentValues.schedule_type) {
        properties.push({
          id: "schedule_type",
          value: currentValues.schedule_type,
        });
      }

      // Add minute property if exists
      if (currentValues.minute) {
        properties.push({
          id: "minute",
          value: currentValues.minute,
        });
      }

      // Add time property if exists
      if (currentValues.time) {
        properties.push({
          id: "time",
          value: currentValues.time,
        });
      }

      // Add day_of_week property if exists
      if (currentValues.day_of_week) {
        properties.push({
          id: "day_of_week",
          value: currentValues.day_of_week,
        });
      }

      // Add day_of_month property if exists
      if (currentValues.day_of_month) {
        properties.push({
          id: "day_of_month",
          value: currentValues.day_of_month,
        });
      }

      // Add timezone property (default to UTC if not provided)
      properties.push({
        id: "timezone",
        value: currentValues.timezone || "UTC",
      });

      return {
        predefined_properties: properties,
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
                prompt: currentValues[prop.id]?.[0]?.prompt,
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

  // New function to reverse compile configuration
  const reverseCompileConfiguration = (nodeData: any, compiledConfig: any) => {
    if (!compiledConfig?.predefined_properties) {
      return {};
    }

    const type = nodeData?.component_type?.toLowerCase();
    const initialValues: { [key: string]: any } = {};

    // First set default values from node definition
    nodeData?.predefined_properties?.forEach((prop: any) => {
      initialValues[prop.id] = prop.default_value ?? "";
    });

    // Handle specific node types
    if (type === "trigger") {
      // Handle triggers - find the schedule value specifically
      const scheduleProp = compiledConfig.predefined_properties.find(
        (prop: any) => prop.id === "schedule"
      );
      if (scheduleProp) {
        initialValues.schedule = scheduleProp.value;
      }

      // Extract schedule type
      const scheduleTypeProp = compiledConfig.predefined_properties.find(
        (prop: any) => prop.id === "schedule_type"
      );
      if (scheduleTypeProp) {
        initialValues.schedule_type = scheduleTypeProp.value;
      }

      // Extract minute
      const minuteProp = compiledConfig.predefined_properties.find(
        (prop: any) => prop.id === "minute"
      );
      if (minuteProp) {
        initialValues.minute = minuteProp.value;
      }

      // Extract time
      const timeProp = compiledConfig.predefined_properties.find(
        (prop: any) => prop.id === "time"
      );
      if (timeProp) {
        initialValues.time = timeProp.value;
      }

      // Extract day_of_week
      const dayOfWeekProp = compiledConfig.predefined_properties.find(
        (prop: any) => prop.id === "day_of_week"
      );
      if (dayOfWeekProp) {
        initialValues.day_of_week = dayOfWeekProp.value;
      }

      // Extract day_of_month
      const dayOfMonthProp = compiledConfig.predefined_properties.find(
        (prop: any) => prop.id === "day_of_month"
      );
      if (dayOfMonthProp) {
        initialValues.day_of_month = dayOfMonthProp.value;
      }

      // Look for timezone value
      const timezoneProp = compiledConfig.predefined_properties.find(
        (prop: any) => prop.id === "timezone"
      );
      if (timezoneProp) {
        initialValues.timezone = timezoneProp.value;
      } else {
        initialValues.timezone = "UTC"; // Default timezone
      }

      // Handle any other properties
      compiledConfig.predefined_properties.forEach((prop: any) => {
        if (
          prop.id !== "schedule" &&
          prop.id !== "schedule_type" &&
          prop.id !== "minute" &&
          prop.id !== "time" &&
          prop.id !== "day_of_week" &&
          prop.id !== "day_of_month" &&
          prop.id !== "timezone" &&
          prop.value !== undefined
        ) {
          initialValues[prop.id] = prop.value;
        }
      });
    } else if (type === "conditional router" || type === "ai-router") {
      // Handle routers - extract paths from output_edges
      const outputEdgesProp = compiledConfig.predefined_properties.find(
        (prop: any) => prop.id === "output_edges"
      );

      if (outputEdgesProp?.extendable_component_properties) {
        initialValues.paths =
          outputEdgesProp.extendable_component_properties.map((prop: any) => ({
            input_edge_id: prop.id,
            name: prop.name,
            conditions: {
              input_edge_condition: prop.input_edge_condition,
              input_edge_value: prop.input_edge_value,
            },
            isValid: true,
          }));
      }
    } else if (type === "ai prompt" || type === "static prompt") {
      // Handle prompt nodes
      compiledConfig.predefined_properties.forEach((prop: any) => {
        if (
          prop.id === "parameterized_brackets" &&
          prop.extendable_component_properties
        ) {
          initialValues[prop.id] = prop.extendable_component_properties.map(
            (extProp: any) => ({
              id: extProp.id,
              name: extProp.name,
              value: extProp.value,
              prompt: extProp.prompt || prop.prompt,
              isValid: true,
            })
          );
        } else if (prop.value !== undefined) {
          initialValues[prop.id] = prop.value;
        }
      });
    } else {
      // Handle standard nodes
      compiledConfig.predefined_properties.forEach((prop: any) => {
        // Special handling for properties with extendable_component_properties
        if (prop.extendable_component_properties) {
          initialValues[prop.id] = prop.extendable_component_properties;
        } else if (prop.value !== undefined) {
          initialValues[prop.id] = prop.value;
        }
      });
    }

    return initialValues;
  };

  const validateNodeConnections = (
    nodeId: string,
    nodeData: any
  ): NodeValidationState => {
    const nodes = getNodes();
    const edges = getEdges();
    const errors: string[] = [];

    // Get all incoming edges to this node
    const incomingEdges = edges.filter((edge) => edge.target === nodeId);

    // Check each incoming connection
    incomingEdges.forEach((edge) => {
      const sourceNode = nodes.find((node) => node.id === edge.source);
      if (!sourceNode?.data) return;

      // Get the output types from source node
      const sourceOutputs = Array.isArray(sourceNode.data.outputs)
        ? sourceNode.data.outputs.map((output: any) => output.data_type).flat()
        : [];
      if (!sourceOutputs) return;

      // Get the supported input types for this node
      const supportedInputs = Array.isArray(nodeData.inputs)
        ? nodeData.inputs.map((input: any) => input.support_data_types).flat()
        : [];
      if (!supportedInputs) return;

      // Check if any output type is supported as input
      const hasCompatibleTypes = sourceOutputs.some((outputType: string) =>
        supportedInputs.includes(outputType)
      );

      if (!hasCompatibleTypes) {
        errors.push(
          `Invalid connection from ${
            sourceNode.data?.component_type || "node"
          }: ` +
            `Output types [${sourceOutputs.join(
              ", "
            )}] are not compatible with ` +
            `input types [${supportedInputs.join(", ")}]`
        );
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  };

  const validateConfiguration = (nodeData: any, compiledConfig: any) => {
    const type = nodeData?.component_type?.toLowerCase();

    // For trigger nodes, we mainly check if the schedule exists
    if (type === "trigger") {
      return compiledConfig.predefined_properties?.some(
        (prop: any) => prop.id === "schedule" && prop.value
      );
    }

    // For conditional router, check if at least 2 paths exist and are properly defined
    if (type === "conditional router") {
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

    // For AI router, check if at least 1 path exists and is properly defined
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

    // For AI prompt or static prompt
    if (type === "ai prompt" || type === "static prompt") {
      return compiledConfig.predefined_properties?.every(
        (compiledProp: any) => {
          if (compiledProp.id === "parameterized_brackets") {
            const connectors =
              compiledProp.extendable_component_properties || [];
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

          // Check if this property is in the required properties of nodeData
          const matchingNodeDataProp = nodeData.predefined_properties?.find(
            (nodeProp: any) => nodeProp.id === compiledProp.id
          );

          // If the original property is required, check if it has a value
          const isRequired = matchingNodeDataProp?.is_required === true;

          if (isRequired) {
            return (
              compiledProp.value !== undefined &&
              compiledProp.value !== null &&
              compiledProp.value !== ""
            );
          }

          return true;
        }
      );
    }

    // For other node types, find required props from nodeData and check if they have values in compiledConfig
    const requiredProps =
      nodeData.predefined_properties
        ?.filter((prop: any) => prop.is_required === true)
        ?.map((prop: any) => prop.id) || [];

    if (requiredProps.length === 0) {
      // If no required props, consider it valid
      return true;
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
    // Existing validation logic
    const nodeData = config.nodeData;
    const compiledProperties = compileConfiguration(nodeData, config.values);
    const isValid = validateConfiguration(nodeData, compiledProperties);
    const node = getNodes().find((node) => node.id === nodeId);
    const edges = getEdges();

    // Store the current configuration
    setNodeConfigurations((prev) => ({
      ...prev,
      [nodeId]: config,
    }));

    // Get name with fallbacks
    // Use the value provided explicitly in config.values.name if it exists
    // Otherwise, fall back to the component_name in the WorkflowConfig or use "Unnamed Component"
    const componentName =
      config.values?.name ||
      (node?.data as any)?.component_name?.default_value ||
      (nodeData as any)?.component_name?.default_value ||
      "Unnamed Component";

    // Process inputs - find all incoming edges to this node
    const incomingEdges = edges.filter((edge) => edge.target === nodeId);
    const formattedInputs = nodeData.inputs
      ? nodeData.inputs
          .map((input: any) => {
            // Find an edge that connects to this input
            const targetHandle = `${nodeId}-input-${input.id}`;
            const edge =
              incomingEdges.find((e) => e.targetHandle === targetHandle) ||
              incomingEdges.find((e) => e.data?.targetInputId === input.id);

            const nodes = getNodes();
            //get the input node
            const inputNode = edge
              ? nodes?.find((n) => n.id === edge.source)
              : undefined;

            // Only include inputs that have connected edges
            if (!edge) return null;

            return {
              id: input.id,
              input_component_id: edge.source,
              input_component_type: inputNode?.data?.component_type?.toString() || "END",
              input_edge_id: edge.id,
            };
          })
          .filter((input: any): input is { 
            id: string;
            input_component_id: string;
            input_component_type: string;
            input_edge_id: string;
          } => input !== null) // Type guard to remove nulls
      : [];

    // Process outputs - find all outgoing edges from this node
    const outgoingEdges = edges.filter((edge) => edge.source === nodeId);
    const formattedOutputs = nodeData.outputs
      ? nodeData.outputs
          .map((output: any) => {
            // For each output, there could be multiple edges
            const connectedEdges = outgoingEdges.filter(
              (e) =>
                e.sourceHandle === `${nodeId}-output-${output.id}` ||
                !e.sourceHandle // If no specific sourceHandle, assume it's using this output
            );

            // Only include outputs that have connected edges
            if (connectedEdges.length === 0) return null;

            // Get the target node to extract its component type
            const targetNode = getNodes().find((n) => n.id === connectedEdges[0].target);
            const targetNodeType = targetNode?.data?.component_type?.toString() || "END";

            return {
              id: output.id,
              output_component_id: connectedEdges[0].target,
              output_component_type: targetNodeType,
              output_edge_id: connectedEdges[0].id,
            };
          })
          .filter((output: any): output is {
            id: string;
            output_component_id: string;
            output_component_type: string;
            output_edge_id: string;
          } => output !== null) // Type guard to remove nulls
      : [];

    // Create compiled config
    const compiledConfig = {
      component_type: nodeData.component_type,
      component_name: componentName,
      component_id: nodeId,
      position: {
        x: node?.position.x ?? 100,
        y: node?.position.y ?? 100,
      },
      inputs: formattedInputs,
      outputs: formattedOutputs,
      ...compiledProperties,
    };

    // Update compiled config in context
    updateNodeValidation(nodeId, isValid);
    updateWorkflowConfig(nodeId, compiledConfig);

    // Update connected nodes' configurations if not already traversing
    if (!isTraversing) {
      traverseAndUpdateNodeConnections();
    }

    return compileConfiguration(nodeData, config.values);
  };

  /**
   * Updates the inputs and outputs for all nodes in the workflow
   * This ensures all nodes have their connections properly configured
   * @param startNodeId Optional node ID to start from (will update all nodes regardless)
   */
  const traverseAndUpdateNodeConnections = (startNodeId?: string) => {
    // Prevent recursive calls
    if (isTraversing) return;
    
    setIsTraversing(true);
    
    try {
      const nodes = getNodes();
      const edges = getEdges();
      
      // Process all nodes in the workflow
      nodes.forEach(node => {
        // Skip processing if no data
        const nodeId = node.id;
        if (!node?.data) return;
        
        const nodeData = node.data;
        
        // Process inputs - find all incoming edges to this node
        const incomingEdges = edges.filter((edge) => edge.target === nodeId);
        const formattedInputs = Array.isArray(nodeData.inputs)
          ? nodeData.inputs
              .map((input: any) => {
                // Find an edge that connects to this input
                const targetHandle = `${nodeId}-input-${input.id}`;
                const edge =
                  incomingEdges.find((e) => e.targetHandle === targetHandle) ||
                  incomingEdges.find((e) => e.data?.targetInputId === input.id);

                const inputNode = edge
                  ? nodes?.find((n) => n.id === edge.source)
                  : undefined;

                // Only include inputs that have connected edges
                if (!edge) return null;

                return {
                  id: input.id,
                  input_component_id: edge.source,
                  input_component_type: inputNode?.data?.component_type?.toString() || "END",
                  input_edge_id: edge.id,
                };
              })
              .filter((input: any): input is { 
                id: string;
                input_component_id: string;
                input_component_type: string;
                input_edge_id: string;
              } => input !== null) // Type guard to remove nulls
          : [];

        // Process outputs - find all outgoing edges from this node
        const outgoingEdges = edges.filter((edge) => edge.source === nodeId);
        const formattedOutputs = Array.isArray(nodeData.outputs)
          ? nodeData.outputs
              .map((output: any) => {
                // For each output, there could be multiple edges
                const connectedEdges = outgoingEdges.filter(
                  (e) =>
                    e.sourceHandle === `${nodeId}-output-${output.id}` ||
                    !e.sourceHandle // If no specific sourceHandle, assume it's using this output
                );

                // Only include outputs that have connected edges
                if (connectedEdges.length === 0) return null;

                // Get the target node to extract its component type
                const targetNode = getNodes().find((n) => n.id === connectedEdges[0].target);
                const targetNodeType = targetNode?.data?.component_type?.toString() || "END";

                return {
                  id: output.id,
                  output_component_id: connectedEdges[0].target,
                  output_component_type: targetNodeType,
                  output_edge_id: connectedEdges[0].id,
                };
              })
              .filter((output: any): output is {
                id: string;
                output_component_id: string;
                output_component_type: string;
                output_edge_id: string;
              } => output !== null) // Type guard to remove nulls
          : [];

        // Get existing config from context
        const existingConfig = nodeConfigurations[nodeId];
        if (!existingConfig) return;
        
        // Create compiled properties
        const compiledProperties = compileConfiguration(nodeData, existingConfig.values);
        
        // Get node name
        const componentName =
          existingConfig.values?.name ||
          (node?.data as any)?.component_name?.default_value ||
          (nodeData as any)?.component_name?.default_value ||
          "Unnamed Component";
        
        // Create compiled config with correct typing to match CompiledNodeConfig
        const compiledConfig = {
          component_type: String(nodeData.component_type || ""),
          component_name: componentName,
          component_id: nodeId,
          position: {
            x: node?.position.x ?? 100,
            y: node?.position.y ?? 100,
          },
          inputs: formattedInputs,
          outputs: formattedOutputs,
          ...compiledProperties,
        };
        
        // Validate the configuration
        const isValid = validateConfiguration(nodeData, compiledProperties);
        
        // Update compiled config in context without triggering new traversal
        updateNodeValidation(nodeId, isValid);
        updateWorkflowConfig(nodeId, compiledConfig);
      });
    } finally {
      // Always reset traversing flag when done
      setIsTraversing(false);
    }
  };

  const deleteNodeConfiguration = (nodeId: string) => {
    // Remove from local configurations state
    setNodeConfigurations((prev) => {
      const updated = { ...prev };
      delete updated[nodeId];
      return updated;
    });

    // Delete node validation state
    updateNodeValidation(nodeId, false);

    // Remove from workflow configuration
    updateWorkflowConfig(nodeId, null);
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
    deleteNodeConfiguration,
    getNodeValidationState,
    getCompiledNodeConfiguration,
    validateNodeConnections,
    reverseCompileConfiguration,
    validateConfiguration,
    traverseAndUpdateNodeConnections,
  };
}

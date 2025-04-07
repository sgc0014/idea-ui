import { useState, useEffect } from "react";
import { useAutomation } from "@/contexts/automation-context";
import { CurlyBracketTextarea } from "../curly-bracket-textarea/curly-bracket-textarea";

interface Path {
  id: string;
  name: string;
  input_edge_id: string;
  conditions: any;
  isValid: boolean;
}

interface AIRouterProps {
  property: any;
  onChange: (values: any[], isValid: boolean) => void;
}

export function AIRouter({ property, onChange }: AIRouterProps) {
  const { selectedNode } = useAutomation();
  const [conditionText, setConditionText] = useState("");
  const [paths, setPaths] = useState<Path[]>([]);

  const handleExtractedItemsChange = (items: any[]) => {
    console.log("items", items);
    const newPaths = items.map((item) => {
      // Check if path with same name already exists
      const existingPath = paths.find((p) => p.name === item.name);
      return {
        id: existingPath?.id || `edge-${Date.now()}-${item.id}`, // Keep existing ID if found
        name: item.name,
        input_edge_id:
          existingPath?.input_edge_id || `edge-${Date.now()}-${item.id}`,
        conditions: {
          input_edge_condition: conditionText,
          input_edge_value: item.value,
        },
        isValid: true,
      };
    });
    setPaths(newPaths);
    onChange(newPaths, validatePaths(newPaths));
  };

  const validatePaths = (currentPaths: Path[]) => {
    return (
      currentPaths.length >= 1 && currentPaths.every((path) => path.isValid)
    );
  };

  // Reset when node changes
  useEffect(() => {
    setConditionText("");
    setPaths([]);
  }, [selectedNode?.component_id?.value]);

  return (
    <div className="space-y-4">
      <CurlyBracketTextarea
        value={conditionText}
        onChange={setConditionText}
        onExtractedItemsChange={handleExtractedItemsChange}
        label={property?.label || "Condition"}
        tooltip={property?.tooltip}
        required={property?.is_required}
        placeholder={
          property?.placeholder ||
          "Write the condition, and AI will help you create different paths..."
        }
        nodeId={selectedNode?.component_id?.value}
        itemType="path"
      />

      {paths.length > 0 && (
        <div className="flex-col gap-2">
          {paths.map((path, index) => (
            <div
              key={path.id}
              className="flex items-center gap-24 p-2 rounded-md"
            >
              <span className="text-gray-500 text-sm">
                Path {String.fromCharCode(65 + index)}
              </span>
              <span className="text-sm">{path.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

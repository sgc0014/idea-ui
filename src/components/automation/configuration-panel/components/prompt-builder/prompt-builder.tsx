import { useState, useEffect, useRef } from "react";
import { useAutomation } from "@/contexts/automation-context";
import { CurlyBracketTextarea } from "../curly-bracket-textarea/curly-bracket-textarea";

interface Connector {
  id: string;
  name: string;
  value: string;
  prompt: string;
  isValid: boolean;
}

interface PromptBuilderProps {
  property: any;
  onChange: (values: any[], isValid: boolean) => void;
  initialConnectors?: any[];
}

export function PromptBuilder({
  property,
  onChange,
  initialConnectors,
}: PromptBuilderProps) {
  const { selectedNode } = useAutomation();

  // If initialConnectors exists, extract prompt text from the first connector
  const initialPrompt =
    initialConnectors && initialConnectors.length > 0
      ? initialConnectors[0].prompt || ""
      : "";

  const [promptText, setPromptText] = useState(initialPrompt);

  // Initialize connectors with initialConnectors if provided
  const [connectors, setConnectors] = useState<Connector[]>(() => {
    if (initialConnectors && initialConnectors.length > 0) {
      console.log(
        "Using initial connectors for prompt builder:",
        initialConnectors
      );
      return initialConnectors.map((connector) => ({
        ...connector,
        isValid: true, // Assume connectors from saved config are valid
      }));
    }
    return [];
  });

  // Keep a ref to the latest prompt text
  const promptTextRef = useRef(promptText);
  const initialSetupDone = useRef(false);

  useEffect(() => {
    promptTextRef.current = promptText;
  }, [promptText]);

  const handlePromptChange = (newText: string) => {
    // Update the prompt text state
    setPromptText(newText);
    // Update ref for immediate access
    promptTextRef.current = newText;
  };

  const handleExtractedItemsChange = (items: any[]) => {
    const currentPromptText = promptTextRef.current;

    const newConnectors = items.map((item) => {
      // Check if connector with same name already exists
      const existingConnector = connectors.find((c) => c.name === item.name);
      return {
        id: existingConnector?.id || item.id,
        name: item.name,
        value: existingConnector?.value || item.value,
        prompt: currentPromptText, // Use the current promptText from ref
        isValid: true,
      };
    });

    setConnectors(newConnectors);

    onChange(newConnectors, validateConnectors(newConnectors));
  };

  const validateConnectors = (currentConnectors: Connector[]) => {
    return (
      currentConnectors.length >= 1 &&
      currentConnectors.every((connector) => connector.isValid)
    );
  };

  // Reset when node changes (but respect initialConnectors)
  useEffect(() => {
    // If we've already processed initialConnectors, don't override
    if (
      initialConnectors &&
      initialConnectors.length > 0 &&
      !initialSetupDone.current
    ) {
      initialSetupDone.current = true;
      return;
    }

    // Only reset when node changes and we don't have initial connectors
    if (!initialConnectors || initialConnectors.length === 0) {
      setPromptText("");
      setConnectors([]);
      promptTextRef.current = "";
    }
  }, [selectedNode?.component_id?.value, initialConnectors]);

  return (
    <div className="space-y-4">
      <CurlyBracketTextarea
        value={promptText}
        onChange={handlePromptChange}
        onExtractedItemsChange={handleExtractedItemsChange}
        label={property?.label || "Prompt"}
        tooltip={property?.tooltip}
        required={property?.is_required}
        placeholder={
          property?.placeholder ||
          "Write your prompt and use {curly brackets} to create connectors..."
        }
        nodeId={selectedNode?.component_id?.value}
        itemType="connector"
      />

      {connectors.length > 0 && (
        <div className="flex-col gap-2">
          {connectors.map((connector, index) => (
            <div
              key={connector.id}
              className="flex items-center gap-24 p-2 rounded-md"
            >
              <span className="text-gray-500 text-sm">
                Connector {String.fromCharCode(65 + index)}
              </span>
              <span className="text-sm text-text">{connector.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

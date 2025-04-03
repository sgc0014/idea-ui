import { useState, useEffect, useRef } from "react";
import { useAutomation } from "@/contexts/automation-context";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LabelWithTooltip } from "../../label-with-tooltip";

interface Path {
  id: string;
  name: string;
  input_edge_id: string;
  conditions: any;
  isValid: boolean;
}

interface AIRouterProps {
  property: any;
  onChange: (values: any) => void;
}

export function AIRouter({ property, onChange }: AIRouterProps) {
  const { selectedNode } = useAutomation();
  const [conditionText, setConditionText] = useState("");
  const [paths, setPaths] = useState<Path[]>([]);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const extractPaths = (text: string) => {
    const regex = /{([^}]+)}/g;
    const matches = text.match(regex) || [];
    return matches.map((match, index) => ({
      id: `path-${index}-${selectedNode?.component_id?.value}`,
      name: match.replace(/[{}]/g, "").trim(),
      input_edge_id: `edge-${Date.now()}-${index}`,
      conditions: {
        input_edge_condition: "equals",
        input_edge_value: match.replace(/[{}]/g, "").trim(),
      },
      isValid: true,
    }));
  };

  const handleWrapWithBrackets = () => {
    const textarea = textAreaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = conditionText.substring(start, end);

    if (selectedText) {
      const newText =
        conditionText.substring(0, start) +
        `{${selectedText}}` +
        conditionText.substring(end);

      setConditionText(newText);
    }
  };

  useEffect(() => {
    const newPaths = extractPaths(conditionText);
    setPaths(newPaths);
    onChange(newPaths);
  }, [conditionText]);

  useEffect(() => {
    setConditionText("");
    setPaths([]);
  }, [selectedNode?.component_id?.value]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <LabelWithTooltip
          label={property?.label || "Condition"}
          tooltip={property?.tooltip}
          required={property?.is_required}
        />
        <div className="relative">
          <Textarea
            ref={textAreaRef}
            value={conditionText}
            onChange={(e) => setConditionText(e.target.value)}
            placeholder="Determine whether the message from the agent is a {success} or an {error}"
            className="min-h-[100px] bg-transparent pr-10"
          />
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-2 top-2 text-xs px-1.5 py-1 h-auto"
            onClick={handleWrapWithBrackets}
          >
            {}
          </Button>
        </div>
      </div>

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

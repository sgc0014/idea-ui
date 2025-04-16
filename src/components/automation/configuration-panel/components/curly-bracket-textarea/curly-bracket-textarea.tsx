import { useRef, useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LabelWithTooltip } from "@/components/ui/label-with-tooltip";

interface ExtractedItem {
  id: string;
  name: string;
  value: string;
}

interface CurlyBracketTextareaProps {
  value: string;
  onChange: (value: string) => void;
  onExtractedItemsChange: (items: ExtractedItem[]) => void;
  label?: string;
  tooltip?: string;
  required?: boolean;
  placeholder?: string;
  nodeId?: string;
  itemType?: "path" | "connector";
}

export function CurlyBracketTextarea({
  value,
  onChange,
  onExtractedItemsChange,
  label = "Condition",
  tooltip,
  required,
  placeholder,
  nodeId,
  itemType = "path",
}: CurlyBracketTextareaProps) {
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const [internalValue, setInternalValue] = useState(value);

  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  const extractItems = (text: string): ExtractedItem[] => {
    const regex = /{([^}]+)}/g;
    const matches = text.match(regex) || [];

    return matches.map((match, index) => {
      const cleanValue = match.replace(/[{}]/g, "").trim();
      return {
        id: `${itemType}-${index}-${nodeId}`,
        name: cleanValue,
        value: cleanValue,
      };
    });
  };

  const handleTextChange = (newValue: string) => {
    setInternalValue(newValue);
    onChange(newValue);
    const items = extractItems(newValue);
    onExtractedItemsChange(items);
  };

  const handleWrapWithBrackets = () => {
    const textarea = textAreaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const selectedText = internalValue.substring(start, end);

    if (selectedText) {
      const newText =
        internalValue.substring(0, start) +
        `{${selectedText}}` +
        internalValue.substring(end);

      handleTextChange(newText);

      setTimeout(() => {
        if (textarea) {
          textarea.focus();
          textarea.setSelectionRange(start, end + 2);
        }
      }, 0);
    }
  };

  return (
    <div className="space-y-2">
      <LabelWithTooltip
        label={label}
        tooltip={tooltip || ""}
        required={required}
      />
      <div className="relative">
        <Textarea
          ref={textAreaRef}
          value={internalValue}
          onChange={(e) => {
            const currentValue = e.target.value;
            handleTextChange(currentValue);
          }}
          placeholder={placeholder}
          className="min-h-[80px] max-h-[80px] bg-transparent pr-10"
        />
        <Button
          variant="default"
          size="lg"
          className="absolute bg-primary/90 right-2 bottom-2 text-md text-white px-1.5 py-1 h-8 w-12"
          onClick={handleWrapWithBrackets}
        >
          {"{ }"}
        </Button>
      </div>
    </div>
  );
}

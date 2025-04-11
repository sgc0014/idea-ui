import { cn } from "@/lib/utils";
import { humaniseSnakeCase } from "@/utilities/string";
import { useEffect } from "react";

interface NodeDescriptionProps {
  description?: string;
  descriptionId?: string;
  compiledConfig?: any;
  isExpanded?: boolean;
  setHasDescription?: (hasDescription: boolean) => void;
  nodeHeight?: number;
}

export function NodeDescription({
  description,
  descriptionId,
  compiledConfig,
  isExpanded = false,
  setHasDescription,
  nodeHeight,
}: NodeDescriptionProps) {
  // If descriptionId exists, get description from compiled config
  const getDescription = () => {
    if (descriptionId && compiledConfig) {
      if (compiledConfig.component_type?.toLowerCase()?.includes("prompt")) {
        const parameterizedBrackets =
          compiledConfig?.predefined_properties?.find(
            (prop: any) => prop.id === "parameterized_brackets"
          );

        return (
          parameterizedBrackets?.[descriptionId?.toLowerCase()] || description
        );
      } else {
        return (
          compiledConfig?.predefined_properties?.find(
            (prop: any) => prop.id === descriptionId
          )?.value || description
        );
      }
    }
    return description;
  };

  const descriptionText = getDescription();

  if (!descriptionText) return null;

  useEffect(() => {
    if (descriptionText) {
      setHasDescription?.(true);
    } else {
      setHasDescription?.(false);
    }
  }, [descriptionText, setHasDescription]);

  return (
    <div
      className={cn(
        "mt-2 gap-[10px] rounded-[4px] px-2 bg-gray-200/90 dark:bg-background-hover w-full items-center",
        isExpanded ? "max-h-none" : "min-h-[25px] max-h-[30px]",
        "overflow-y-auto",
        "[&::-webkit-scrollbar]:w-2",
        "[&::-webkit-scrollbar-thumb]:rounded-lg",
        "[&::-webkit-scrollbar-thumb]:bg-gray-400/50",
        "[&::-webkit-scrollbar-track]:bg-transparent",
        "hover:[&::-webkit-scrollbar-thumb]:bg-gray-300"
      )}
      style={{ minHeight: `${nodeHeight}px` }}
    >
      <p className="text-sm text-text dark:text-gray-400 py-1 pr-1 items-center">
        {descriptionText ? humaniseSnakeCase(descriptionText) : ""}
      </p>
    </div>
  );
}

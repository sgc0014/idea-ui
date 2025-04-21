import { cn } from "@/lib/utils";
import { NODE_TYPES } from "@/utilities/automation_constants";
import { humaniseSnakeCase } from "@/utilities/string";
import { useTheme } from "next-themes";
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
  const { theme } = useTheme();

  const getDescription = () => {
    if (descriptionId && compiledConfig) {
      if (
        compiledConfig.component_type
          ?.toLowerCase()
          ?.includes(NODE_TYPES.PROMPT)
      ) {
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

  useEffect(() => {
    if (setHasDescription) {
      setHasDescription(!!descriptionText);
    }
  }, [descriptionText, setHasDescription]);

  if (!descriptionText) return null;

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
      <p
        className={`text-sm ${
          theme === "dark" ? "text-gray-500" : "text-text"
        } py-1 pr-1 items-center`}
      >
        {descriptionText ? humaniseSnakeCase(descriptionText) : ""}
      </p>
    </div>
  );
}

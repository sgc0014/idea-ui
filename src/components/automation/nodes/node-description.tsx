interface NodeDescriptionProps {
  description?: string;
  descriptionId?: string;
  compiledConfig?: any;
}

export function NodeDescription({
  description,
  descriptionId,
  compiledConfig,
}: NodeDescriptionProps) {
  // If descriptionId exists, get description from compiled config
  const getDescription = () => {
    if (descriptionId && compiledConfig) {
      if (compiledConfig.component_type?.toLowerCase()?.includes("prompt")) {
        console.log(
          "PARAMETERIZED BRACKETS",
          descriptionId,
          compiledConfig?.predefined_properties?.find(
            (prop: any) => prop.id === "parameterized_brackets"
          )
        );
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

  return (
    <div
      className="mt-2 py-1 gap-[10px] rounded-[4px] px-2 bg-gray-200/90 dark:bg-background-hover w-full items-center min-h-[25px] max-h-[40px] overflow-y-auto
      [&::-webkit-scrollbar]:w-2
      [&::-webkit-scrollbar-thumb]:rounded-lg
      [&::-webkit-scrollbar-thumb]:bg-gray-400/50
      [&::-webkit-scrollbar-track]:bg-transparent
      hover:[&::-webkit-scrollbar-thumb]:bg-gray-300"
    >
      <p className="text-xs text-gray-600 dark:text-gray-400 pr-1 items-center">
        {descriptionText}
      </p>
    </div>
  );
}

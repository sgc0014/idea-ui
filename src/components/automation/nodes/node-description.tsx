interface NodeDescriptionProps {
  description?: string;
}

export function NodeDescription({ description }: NodeDescriptionProps) {
  if (!description) return null;

  return (
    <div
      className="mt-2 gap-[10px] rounded-[4px] py-1 px-2 bg-gray-200/90 dark:bg-background-hover max-h-[40px] overflow-y-auto
      [&::-webkit-scrollbar]:w-2
      [&::-webkit-scrollbar-thumb]:rounded-lg
      [&::-webkit-scrollbar-thumb]:bg-gray-400/50
      [&::-webkit-scrollbar-track]:bg-transparent
      hover:[&::-webkit-scrollbar-thumb]:bg-gray-300"
    >
      <p className="text-xs text-gray-600 dark:text-gray-400 pr-1">
        {description}
      </p>
    </div>
  );
}

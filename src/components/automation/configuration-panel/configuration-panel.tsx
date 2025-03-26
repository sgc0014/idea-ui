import { SidePanel } from "@/components/ui/side-panel";
import { ConfigurationForm } from "./configuration-form";
import { useAutomation } from "@/contexts/automation-context";
import { PencilIcon } from "lucide-react";
import { useTheme } from "next-themes";

interface ConfigurationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ConfigurationPanel({
  isOpen,
  onClose,
}: ConfigurationPanelProps) {
  const { selectedNode } = useAutomation();
  const { theme } = useTheme();

  const handleFormChange = (values: any) => {
    // Handle form value changes
    console.log("Form values changed:", values);
  };

  return (
    <SidePanel
      isOpen={isOpen}
      onClose={onClose}
      position="right"
      width="30vw"
      height="85vh"
      className="bg-background-first dark:bg-background-first sm:mt-16 h-80 md:h-96 lg:h-1/2"
      headerContent={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            {selectedNode?.icon && (
              <img
                src={
                  theme === "dark"
                    ? selectedNode.icon.dark
                    : selectedNode.icon.light
                }
                alt=""
                className="w-5 h-5"
              />
            )}
            <h2 className="text-lg font-semibold">
              {selectedNode?.component_name?.default_value || "Configuration"}
            </h2>
          </div>
          <button className="hover:bg-background-hover p-2 rounded-md">
            <PencilIcon className="w-4 h-4" />
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-medium text-gray-500">
            Configure your node settings
          </h3>
        </div>
        <div className="px-6 pb-4">
          <ConfigurationForm
            nodeData={selectedNode}
            onChange={handleFormChange}
          />
        </div>
      </div>
    </SidePanel>
  );
}

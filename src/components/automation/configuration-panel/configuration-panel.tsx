import { SidePanel } from "@/components/ui/side-panel";
import { ConfigurationForm } from "./configuration-form";
import { useAutomation } from "@/contexts/automation-context";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import PencilSvg from "../../../../public/images/pencilSvg";
import { X } from "lucide-react";
import { useAutomationConfiguration } from "@/hooks/use-automation-configuration";

interface ConfigurationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ConfigurationPanel({
  isOpen,
  onClose,
}: ConfigurationPanelProps) {
  const { selectedNode, activeNodeId } = useAutomation();
  const { theme } = useTheme();
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const { updateNodeConfiguration } = useAutomationConfiguration();

  // Reset form values when selected node changes
  useEffect(() => {
    setFormValues({});
  }, [selectedNode?.component_id?.value]);

  const handleFormChange = (values: any, isValid: boolean) => {
    setFormValues(values);
  };

  const handleClose = () => {
    console.log(
      "node validation status handle close",
      selectedNode?.component_id?.value,
      activeNodeId,
      formValues
    );
    updateNodeConfiguration(selectedNode?.component_id?.value, {
      nodeData: selectedNode,
      values: formValues,
    });
    onClose();
  };

  return (
    <SidePanel
      isOpen={isOpen}
      onClose={handleClose}
      position="right"
      width="537px"
      height="85vh"
      className="bg-background-first dark:bg-background-first sm:mt-14 h-80 md:h-96 lg:h-1/2"
      hideCloseButton={false}
      headerContent={
        <div className="flex-col items-center justify-between w-full">
          <div className="flex items-center justify-start w-full">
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
              <h2 className="text-md font-semibold">
                {selectedNode?.component_name?.default_value || "Configuration"}
              </h2>
            </div>
            <button className="hover:bg-background-hover p-2 rounded-md">
              <PencilSvg className="w-4 h-4" />
            </button>
          </div>
          {selectedNode?.component_description && (
            <p className="text-sm text-gray-500">
              {selectedNode?.component_description}
            </p>
          )}
        </div>
      }
    >
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-auto">
          <div className="px-4 pb-4 pt-1">
            <ConfigurationForm
              nodeData={selectedNode}
              onChange={handleFormChange}
              onClose={handleClose}
            />
          </div>
        </div>

        {/* <div className="border-t border-border p-4 flex justify-end gap-3 bg-background-first mb-6">
          <Button
            variant="ghost"
            onClick={onClose}
            className="hover:bg-background-hover"
          >
            Cancel
          </Button>
          <Button disabled={!isFormValid} onClick={handleSave}>
            Save
          </Button>
        </div> */}
      </div>
    </SidePanel>
  );
}

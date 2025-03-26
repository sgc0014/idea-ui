import { SidePanel } from "@/components/ui/side-panel";

interface ConfigurationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

export function ConfigurationPanel({
  isOpen,
  onClose,
  children,
}: ConfigurationPanelProps) {
  return (
    <SidePanel
      isOpen={isOpen}
      onClose={onClose}
      position="right"
      width="30vw"
      height={"85vh"}
      className="bg-background-first dark:bg-background-first sm:mt-16 h-80 md:h-96 lg:h-1/2"
      title="Configuration"
    >
      <div className="flex flex-col gap-4">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-medium text-gray-500">
            Configure your node settings
          </h3>
        </div>
        <div className="px-6 pb-4">{children}</div>
      </div>
    </SidePanel>
  );
}

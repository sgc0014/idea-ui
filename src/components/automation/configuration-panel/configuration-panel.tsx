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
      width="400px"
      title="Configuration"
    >
      <div className="p-6">{children}</div>
    </SidePanel>
  );
}

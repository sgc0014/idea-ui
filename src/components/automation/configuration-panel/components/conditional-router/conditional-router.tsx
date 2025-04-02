import { Button } from "@/components/ui/button";
import { PlusIcon, Settings2, X } from "lucide-react";
import { useState } from "react";
import { SidePanel } from "@/components/ui/side-panel";
import { PathForm } from "./path-form";

interface ConditionalRouterProps {
  property: any;
  onChange: (values: any) => void;
}

interface Path {
  id: string;
  name: string;
  conditions: any;
}

export function ConditionalRouter({ property, onChange }: ConditionalRouterProps) {
  const [paths, setPaths] = useState<Path[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPath, setSelectedPath] = useState<Path | null>(null);

  const handleAddPath = () => {
    const newPath = {
      id: `path-${paths.length + 1}`,
      name: `Path ${String.fromCharCode(65 + paths.length)}`, // A, B, C...
      conditions: {}
    };
    setPaths([...paths, newPath]);
    setSelectedPath(newPath);
    setIsFormOpen(true);
  };

  const handleDeletePath = (pathId: string) => {
    setPaths(paths.filter(p => p.id !== pathId));
    onChange(paths.filter(p => p.id !== pathId));
  };

  const handlePathUpdate = (pathId: string, updatedValues: any) => {
    const updatedPaths = paths.map(path => 
      path.id === pathId ? { ...path, conditions: updatedValues } : path
    );
    setPaths(updatedPaths);
    onChange(updatedPaths);
    setIsFormOpen(false);
  };

  return (
    <>
      <div className="space-y-4">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleAddPath}
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Path
        </Button>

        <div className="space-y-2">
          {paths.map((path) => (
            <div 
              key={path.id}
              className="flex items-center justify-between p-3 bg-background rounded-md border"
            >
              <div className="flex items-center gap-2">
                <div className="w-5 h-5">
                  {/* Path icon from your design */}
                </div>
                <span>{path.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSelectedPath(path);
                    setIsFormOpen(true);
                  }}
                >
                  <Settings2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeletePath(path.id)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <SidePanel
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        position="right"
        width="500px"
        height="85vh"
      >
        {selectedPath && (
          <PathForm
            path={selectedPath}
            properties={property.extendable_component_properties?.filter(
              (prop: any) => !prop.auto_generated
            )}
            onSave={(values) => handlePathUpdate(selectedPath.id, values)}
            onClose={() => setIsFormOpen(false)}
            icon={property.icon}
          />
        )}
      </SidePanel>
    </>
  );
} 
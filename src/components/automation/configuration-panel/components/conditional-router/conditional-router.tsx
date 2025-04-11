import React, { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon, TriangleAlert, X } from "lucide-react";
import { SidePanel } from "@/components/ui/side-panel";
import { PathForm } from "./path-form";
import { useAutomation } from "@/contexts/automation-context";
import { useTheme } from "next-themes";
import ConfigurationWheelSvg from "../../../../../../public/images/configurationWheelSvg";
import Image from "next/image";

interface ConditionalRouterProps {
  property: any;
  onChange: (values: any[], isValid: boolean) => void;
}

interface Path {
  id: string;
  name: string;
  input_edge_id: string;
  conditions: any;
  isValid?: boolean;
}

export function ConditionalRouter({
  property,
  onChange,
}: ConditionalRouterProps) {
  const { selectedNode } = useAutomation();
  const { theme } = useTheme();
  const [paths, setPaths] = useState<Path[]>(() => {
    const defaultPaths: Path[] = [
      {
        id: `path-1-${selectedNode?.component_id?.value}`,
        name: "Path A",
        input_edge_id: `edge-${Date.now()}-1`,
        conditions: {},
        isValid: false,
      },
      {
        id: `path-2-${selectedNode?.component_id?.value}`,
        name: "Path B",
        input_edge_id: `edge-${Date.now()}-2`,
        conditions: {},
        isValid: false,
      },
    ];
    return defaultPaths;
  });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPath, setSelectedPath] = useState<Path | null>(null);

  // Reset paths when node changes
  useEffect(() => {
    setPaths([
      {
        id: `path-1-${selectedNode?.component_id?.value}`,
        name: "Path A",
        input_edge_id: `edge-${Date.now()}-1`,
        conditions: {},
        isValid: false,
      },
      {
        id: `path-2-${selectedNode?.component_id?.value}`,
        name: "Path B",
        input_edge_id: `edge-${Date.now()}-2`,
        conditions: {},
        isValid: false,
      },
    ]);
    setSelectedPath(null);
    setIsFormOpen(false);
  }, [selectedNode?.component_id?.value]);

  // Memoized path validation functions to prevent dependency changes on every render
  const validatePath = useCallback(
    (path: Path) => {
      const requiredFields = property.extendable_component_properties
        .filter((prop: any) => prop.is_required && !prop.auto_generated)
        .map((prop: any) => prop.id);

      // Check if all required fields have values
      const hasAllRequiredFields = requiredFields.every((fieldId: string) => {
        // input_edge_name is stored in path.name
        if (fieldId === "input_edge_name") {
          return !!path.name;
        }
        // input_edge_id is auto-generated
        if (fieldId === "input_edge_id") {
          return !!path.input_edge_id;
        }
        // All other fields are in conditions
        return !!path.conditions[fieldId];
      });

      return hasAllRequiredFields;
    },
    [property.extendable_component_properties]
  );

  const validateAllPaths = useCallback(
    (currentPaths: Path[]) => {
      return currentPaths.map((path) => ({
        ...path,
        isValid: validatePath(path),
      }));
    },
    [validatePath]
  );

  const handleAddPath = () => {
    const newPath = {
      id: `path-${paths.length + 1}`,
      name: `Path ${String.fromCharCode(65 + paths.length)}`,
      input_edge_id: `edge-${Date.now()}`, // Auto-generated input edge ID
      conditions: {},
      isValid: false,
    };
    const updatedPaths = [...paths, newPath];
    setPaths(updatedPaths);
    setSelectedPath(newPath);
    setIsFormOpen(true);
    onChange(updatedPaths, validatePaths(updatedPaths));
  };

  const handleDeletePath = (pathId: string) => {
    const updatedPaths = paths.filter((p) => p.id !== pathId);
    setPaths(updatedPaths);
    onChange(updatedPaths, validatePaths(updatedPaths));
  };

  const handlePathUpdate = (pathId: string, updatedValues: any) => {
    const updatedPaths = paths.map((path) =>
      path.id === pathId
        ? {
            ...path,
            ...updatedValues,
            isValid: validatePath({ ...path, ...updatedValues }),
          }
        : path
    );
    console.log("updatedPaths", updatedPaths);
    setPaths(updatedPaths);
    onChange(updatedPaths, validatePaths(updatedPaths));
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedPath(null);
  };

  const validatePaths = useCallback((currentPaths: Path[]) => {
    return currentPaths.every((path) => path.isValid);
  }, []);

  useEffect(() => {
    if (paths.length > 0) {
      const validatedPaths = validateAllPaths(paths);
      setPaths(validatedPaths);
      onChange(validatedPaths, validatePaths(validatedPaths));
    }
  }, [paths, validateAllPaths, onChange, validatePaths]);

  const isLastTwoPaths = paths.length <= 2;

  return (
    <>
      <div className="space-y-4">
        <Button
          type="button"
          variant="default"
          className="bg-gray-100 text-text text-md hover:bg-gray-200"
          onClick={handleAddPath}
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Path
        </Button>

        <div className="space-y-2">
          {paths.map((path) => (
            <div
              key={path.id}
              className="flex items-center justify-between p-1.5 text-sm bg-gray-100/20 rounded-md border"
            >
              <div className="flex items-center gap-2">
                <div
                  className={`p-1 rounded-full ${
                    theme === "dark" ? "bg-gray-700" : "bg-gray-100"
                  }`}
                >
                  {selectedNode?.icon && (
                    <Image
                      src="/images/automation/conditionalRouterActive.svg"
                      alt=""
                      width={20}
                      height={20}
                      className={`w-5 h-5 ${
                        theme === "dark" ? "text-white" : "text-black"
                      }`}
                    />
                  )}
                </div>
                <span>{path.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {!path.isValid && (
                  <TriangleAlert className="w-4 h-4 text-error" />
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSelectedPath(path);
                    setIsFormOpen(true);
                  }}
                >
                  <ConfigurationWheelSvg />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeletePath(path.id)}
                  disabled={isLastTwoPaths}
                  className={
                    isLastTwoPaths ? "opacity-50 cursor-not-allowed" : ""
                  }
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
        onClose={handleCloseForm}
        position="right"
        width="500px"
        height="85vh"
        className="bg-background-first"
        hideCloseButton={true}
      >
        {selectedPath && (
          <PathForm
            path={selectedPath}
            properties={property.extendable_component_properties?.filter(
              (prop: any) => !prop.auto_generated
            )}
            onSave={(values) => handlePathUpdate(selectedPath.id, values)}
            onClose={handleCloseForm}
          />
        )}
      </SidePanel>
    </>
  );
}

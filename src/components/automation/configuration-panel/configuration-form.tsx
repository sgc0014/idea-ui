import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Select } from "@/components/ui/select/select";

interface ConfigurationFormProps {
  nodeData: any;
  onChange: (values: any) => void;
}

export function ConfigurationForm({
  nodeData,
  onChange,
}: ConfigurationFormProps) {
  const [formValues, setFormValues] = useState<Record<string, any>>({});

  useEffect(() => {
    // Initialize form values from predefined properties
    if (nodeData?.predefined_properties) {
      const initialValues = nodeData.predefined_properties.reduce(
        (acc: any, prop: any) => {
          acc[prop.name] = prop.default_value || "";
          return acc;
        },
        {}
      );
      setFormValues(initialValues);
    }
  }, [nodeData]);

  const handleInputChange = (name: string, value: any) => {
    setFormValues((prev) => {
      const updated = { ...prev, [name]: value };
      onChange(updated);
      return updated;
    });
  };

  const renderField = (property: any) => {
    const { type, name, label, options, default_value, required } = property;

    switch (type.toLowerCase()) {
      case "text":
      case "string":
        return (
          <div className="space-y-2" key={name}>
            <Label>{label || name}</Label>
            <Input
              value={formValues[name] || ""}
              onChange={(e) => handleInputChange(name, e.target.value)}
              required={required}
              placeholder={default_value}
            />
          </div>
        );

      case "select":
      case "dropdown":
        return (
          <div className="space-y-2" key={name}>
            <Label>{label || name}</Label>
            <Select
              value={formValues[name] || ""}
              onValueChange={(value) => handleInputChange(name, value)}
              required={required}
            >
              {options?.map((option: any) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        );

      case "boolean":
      case "switch":
        return (
          <div className="flex items-center justify-between" key={name}>
            <Label>{label || name}</Label>
            <Switch
              checked={formValues[name] || false}
              onCheckedChange={(checked) => handleInputChange(name, checked)}
            />
          </div>
        );

      default:
        return null;
    }
  };

  if (!nodeData?.predefined_properties) return null;

  return (
    <div className="space-y-6">
      {nodeData.predefined_properties.map((property: any) =>
        renderField(property)
      )}
    </div>
  );
}

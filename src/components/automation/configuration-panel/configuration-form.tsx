import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
// import { useQuery } from "@tanstack/react-query";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select/select";

interface ConfigurationFormProps {
  nodeData: any;
  onChange: (values: any, isValid: boolean) => void;
}

export function ConfigurationForm({
  nodeData,
  onChange,
}: ConfigurationFormProps) {
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (nodeData?.predefined_properties) {
      const initialValues = nodeData.predefined_properties.reduce(
        (acc: any, prop: any) => {
          acc[prop.id] = prop.default_value ?? "";
          return acc;
        },
        {}
      );
      setFormValues(initialValues);
      validateForm(initialValues);
    }
  }, [nodeData]);

  const validateForm = (values: Record<string, any>) => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    nodeData?.predefined_properties?.forEach((prop: any) => {
      if (prop.is_required && !values[prop.id]) {
        newErrors[prop.id] = `${prop.label} is required`;
        isValid = false;
      } else if (prop.regex_validation && values[prop.id]) {
        const regex = new RegExp(prop.regex_validation);
        if (!regex.test(values[prop.id])) {
          newErrors[prop.id] = `Invalid ${prop.label.toLowerCase()} format`;
          isValid = false;
        }
      }
    });

    setErrors(newErrors);
    onChange(values, isValid);
  };

  const handleInputChange = (name: string, value: any) => {
    const updated = { ...formValues, [name]: value };
    setFormValues(updated);
    validateForm(updated);
  };

  // For API-based dropdowns
  const fetchApiOptions = async (endpoint: string) => {
    // const response = await axios.get(endpoint);
    // return response.data;
  };

  const getValueFromJsonPath = (data: any, path: string) => {
    // Simple JSON path implementation
    const parts = path.replace(/^\$\./, "").split(".");
    return parts.reduce((acc, part) => acc?.[part], data);
  };

  const renderField = (property: any) => {
    const {
      id,
      label,
      type,
      options,
      default_value,
      is_required,
      tooltip,
      regex_validation,
      api_endpoint,
      api_json_path_for_label,
      api_json_path_for_value,
    } = property;

    const commonInputClasses =
      "bg-transparent border-input hover:bg-background-hover focus:ring-1 focus:ring-ring";

    switch (type.toLowerCase()) {
      case "text": {
        if (regex_validation?.includes("password")) {
          return (
            <div className="space-y-2" key={id}>
              <Label>
                {label}
                {is_required && <span className="text-destructive">*</span>}
              </Label>
              <Input
                value={formValues[id] || ""}
                onChange={(e) => handleInputChange(id, e.target.value)}
                required={is_required}
                placeholder={default_value}
                className={commonInputClasses}
                error={errors[id]}
              />
              {errors[id] && (
                <p className="text-sm text-destructive">{errors[id]}</p>
              )}
            </div>
          );
        }
        return (
          <div className="space-y-2" key={id}>
            <Label>
              {label}
              {is_required && <span className="text-destructive">*</span>}
            </Label>
            <Input
              value={formValues[id] || ""}
              onChange={(e) => handleInputChange(id, e.target.value)}
              required={is_required}
              placeholder={default_value}
              pattern={regex_validation}
              title={tooltip}
              className={commonInputClasses}
              error={errors[id]}
            />
            {errors[id] && (
              <p className="text-sm text-destructive">{errors[id]}</p>
            )}
          </div>
        );
      }

      case "textarea":
        return (
          <div className="space-y-2" key={id}>
            <Label>
              {label}
              {is_required && <span className="text-destructive">*</span>}
            </Label>
            <Textarea
              value={formValues[id] || ""}
              onChange={(e) => handleInputChange(id, e.target.value)}
              required={is_required}
              placeholder={default_value}
              className={commonInputClasses}
              error={errors[id]}
            />
            {errors[id] && (
              <p className="text-sm text-destructive">{errors[id]}</p>
            )}
          </div>
        );

      case "number":
        return (
          <div className="space-y-2" key={id}>
            <Label>
              {label}
              {is_required && <span className="text-destructive">*</span>}
            </Label>
            <Input
              type="number"
              value={formValues[id] || ""}
              onChange={(e) => handleInputChange(id, e.target.value)}
              required={is_required}
              placeholder={default_value?.toString()}
              className={commonInputClasses}
              error={errors[id]}
            />
            {errors[id] && (
              <p className="text-sm text-destructive">{errors[id]}</p>
            )}
          </div>
        );

      case "dropdown":
        return (
          <div className="space-y-2" key={id}>
            <Label>
              {label}
              {is_required && <span className="text-destructive">*</span>}
            </Label>
            <Select
              value={formValues[id] || ""}
              onValueChange={(value) => handleInputChange(id, value)}
            >
              <SelectTrigger className="bg-transparent h-9">
                <SelectValue placeholder={`Select ${label}`} />
              </SelectTrigger>
              <SelectContent>
                {options?.map((option: any) => (
                  <SelectItem
                    key={typeof option === "string" ? option : option.value}
                    value={typeof option === "string" ? option : option.value}
                  >
                    {typeof option === "string" ? option : option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors[id] && (
              <p className="text-sm text-destructive">{errors[id]}</p>
            )}
          </div>
        );

      // case "api-dropdown": {
      //   const { data: apiData, isLoading } = useQuery({
      //     queryKey: ["api-options", api_endpoint],
      //     queryFn: () => fetchApiOptions(api_endpoint),
      //     enabled: !!api_endpoint,
      //   });

      //   const apiOptions = apiData
      //     ? apiData.map((item: any) => ({
      //         value: getValueFromJsonPath(item, api_json_path_for_value),
      //         label: getValueFromJsonPath(item, api_json_path_for_label),
      //       }))
      //     : [];

      //   return (
      //     <div className="space-y-2" key={id}>
      //       <Label>{label}</Label>
      //       <Select
      //         value={formValues[id] || ""}
      //         onValueChange={(value) => handleInputChange(id, value)}
      //         disabled={isLoading}
      //       >
      //         <SelectTrigger>
      //           <SelectValue
      //             placeholder={isLoading ? "Loading..." : `Select ${label}`}
      //           />
      //         </SelectTrigger>
      //         <SelectContent>
      //           {apiOptions.map((option: any) => (
      //             <SelectItem key={option.value} value={option.value}>
      //               {option.label}
      //             </SelectItem>
      //           ))}
      //         </SelectContent>
      //       </Select>
      //     </div>
      //   );
      // }

      case "boolean":
      case "switch":
        return (
          <div className="flex items-center justify-between" key={id}>
            <Label>
              {label}
              {is_required && <span className="text-destructive">*</span>}
            </Label>
            <Switch
              checked={formValues[id] || false}
              onCheckedChange={(checked) => handleInputChange(id, checked)}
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

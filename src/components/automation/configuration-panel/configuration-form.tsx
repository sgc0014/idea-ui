import { useEffect } from "react";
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
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { CronBuilder } from "../../cron-builder";
import cronstrue from "cronstrue";
import { ConditionalRouter } from "./components/conditional-router/conditional-router";
import { AIRouter } from "./components/ai-router/ai-router";

interface ConfigurationFormProps {
  nodeData: any;
  onChange: (values: any, isValid: boolean) => void;
  onClose: () => void;
}

export function ConfigurationForm({
  nodeData,
  onChange,
  onClose,
}: ConfigurationFormProps) {
  // Generate validation schema based on predefined properties
  const generateValidationSchema = () => {
    const schema: { [key: string]: any } = {};

    nodeData?.predefined_properties?.forEach((prop: any) => {
      // Initialize schema based on type
      switch (prop.type.toLowerCase()) {
        case "number":
          schema[prop.id] = Yup.number().typeError("Must be a number");
          break;
        case "boolean":
        case "switch":
          schema[prop.id] = Yup.boolean();
          break;
        default:
          schema[prop.id] = Yup.string();
      }

      // Add required validation if needed
      if (prop.is_required) {
        schema[prop.id] = schema[prop.id].required(`${prop.label} is required`);
      }

      // Add regex validation for string fields
      if (prop.regex_validation && prop.type.toLowerCase() === "text") {
        schema[prop.id] = schema[prop.id].matches(
          new RegExp(prop.regex_validation),
          `Invalid ${prop.label.toLowerCase()} format`
        );
      }
    });

    if (nodeData?.component_type?.toLowerCase() === "trigger") {
      schema.schedule = Yup.string()
        .required("Schedule is required")
        .test("valid-cron", "Invalid cron expression", (value) => {
          try {
            cronstrue.toString(value || "");
            return true;
          } catch {
            return false;
          }
        });
      schema.timezone = Yup.string().required("Timezone is required");
    }

    return Yup.object().shape(schema);
  };

  // Generate initial values from predefined properties
  const generateInitialValues = () => {
    const initialValues: { [key: string]: any } = {};
    nodeData?.predefined_properties?.forEach((prop: any) => {
      initialValues[prop.id] = prop.default_value ?? "";
    });

    // Add schedule and timezone fields for trigger nodes
    if (nodeData?.component_type?.toLowerCase() === "trigger") {
      initialValues.schedule = "";
      initialValues.timezone = "UTC";
    }
    return initialValues;
  };

  const renderField = (property: any, field: any, form: any) => {
    const { id, label, type, options, default_value, is_required, tooltip } =
      property;

    const error = form.touched[id] && form.errors[id];
    const commonInputClasses =
      "bg-transparent border-input hover:bg-background-hover focus:ring-1 focus:ring-ring";

    switch (type.toLowerCase()) {
      case "text":
        return (
          <div className="space-y-2" key={id}>
            <Label>
              {label}
              {is_required && <span className="text-destructive">*</span>}
            </Label>
            <Input
              {...field}
              placeholder={default_value}
              title={tooltip}
              className={commonInputClasses}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        );

      case "textarea":
        return (
          <div className="space-y-2" key={id}>
            <Label>
              {label}
              {is_required && <span className="text-destructive">*</span>}
            </Label>
            <Textarea
              {...field}
              placeholder={default_value}
              className={commonInputClasses}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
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
              {...field}
              type="number"
              placeholder={default_value?.toString()}
              className={commonInputClasses}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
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
              value={field.value}
              onValueChange={(value) => form.setFieldValue(id, value)}
              onOpenChange={() => form.setFieldTouched(id, true)}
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
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        );

      case "boolean":
      case "switch":
        return (
          <div className="flex items-center justify-between" key={id}>
            <Label>
              {label}
              {is_required && <span className="text-destructive">*</span>}
            </Label>
            <Switch
              checked={field.value}
              onCheckedChange={(checked) => form.setFieldValue(id, checked)}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        );

      case "extendable-component-by-button":
        return (
          <ConditionalRouter
            key={id}
            property={property}
            onChange={(values) => form.setFieldValue(id, values)}
          />
        );

      default:
        return null;
    }
  };

  if (!nodeData?.predefined_properties) return null;

  const isTriggerNode = nodeData.component_type?.toLowerCase() === "trigger";
  const isConditionalRouterNode =
    nodeData.component_type?.toLowerCase() === "conditional router";
  const isAIRouterNode = nodeData.component_type?.toLowerCase() === "ai-router";

  const renderContent = () => {
    if (isTriggerNode) {
      return (
        <div className="space-y-2">
          <CronBuilder
            onChange={(cronExpression) => {
              onChange({ schedule: cronExpression }, true);
            }}
          />
        </div>
      );
    }

    if (isConditionalRouterNode) {
      return nodeData.predefined_properties.map((property: any) => {
        if (property.type === "extendable-component-by-button") {
          return (
            <ConditionalRouter
              key={property.id}
              property={property}
              onChange={(values) => onChange({ paths: values }, true)}
            />
          );
        }
        return (
          <Field key={property.id} name={property.id}>
            {({ field, form }: any) => renderField(property, field, form)}
          </Field>
        );
      });
    } else if (isAIRouterNode) {
      return nodeData.predefined_properties.map((property: any) => {
        if (property.type === "extendable-component-by-bracket") {
          return (
            <AIRouter
              key={property.id}
              property={property}
              onChange={(values) => onChange({ paths: values }, true)}
            />
          );
        }
      });
    }
    return nodeData.predefined_properties.map((property: any) => (
      <Field key={property.id} name={property.id}>
        {({ field, form }: any) => renderField(property, field, form)}
      </Field>
    ));
  };

  return (
    <Formik
      key={nodeData?.component_id?.value}
      initialValues={generateInitialValues()}
      validationSchema={generateValidationSchema()}
      onSubmit={() => {}}
      validateOnMount
      validateOnChange
      validateOnBlur
    >
      {(formikProps) => {
        useEffect(() => {
          onChange(formikProps.values, formikProps.isValid);
        }, [formikProps.values, formikProps.isValid]);

        return <Form className="">{renderContent()}</Form>;
      }}
    </Formik>
  );
}

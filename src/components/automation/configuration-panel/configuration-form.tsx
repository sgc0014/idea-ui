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
import { Formik, Form, Field, FormikHelpers } from "formik";
import * as Yup from "yup";

interface ConfigurationFormProps {
  nodeData: any;
  onChange: (values: any, isValid: boolean) => void;
}

export function ConfigurationForm({
  nodeData,
  onChange,
}: ConfigurationFormProps) {
  // Generate validation schema based on predefined properties
  const generateValidationSchema = () => {
    const schema: { [key: string]: any } = {};

    nodeData?.predefined_properties?.forEach((prop: any) => {
      let fieldSchema = Yup.string();

      // Handle required fields
      if (prop.is_required) {
        fieldSchema = fieldSchema.required(`${prop.label} is required`);
      }

      // Handle regex validation
      if (prop.regex_validation) {
        fieldSchema = fieldSchema.matches(
          new RegExp(prop.regex_validation),
          `Invalid ${prop.label.toLowerCase()} format`
        );
      }

      // Handle different types
      switch (prop.type.toLowerCase()) {
        case "number":
          fieldSchema = Yup.number().typeError("Must be a number");
          if (prop.is_required) {
            fieldSchema = fieldSchema.required(`${prop.label} is required`);
          }
          break;
        case "boolean":
        case "switch":
          fieldSchema = Yup.boolean();
          break;
        // Add more type-specific validation as needed
      }

      schema[prop.id] = fieldSchema;
    });

    return Yup.object().shape(schema);
  };

  // Generate initial values from predefined properties
  const generateInitialValues = () => {
    const initialValues: { [key: string]: any } = {};
    nodeData?.predefined_properties?.forEach((prop: any) => {
      initialValues[prop.id] = prop.default_value ?? "";
    });
    return initialValues;
  };

  const handleSubmit = (values: any, { setSubmitting }: FormikHelpers<any>) => {
    onChange(values, true);
    setSubmitting(false);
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

      default:
        return null;
    }
  };

  if (!nodeData?.predefined_properties) return null;

  return (
    <Formik
      initialValues={generateInitialValues()}
      validationSchema={generateValidationSchema()}
      onSubmit={handleSubmit}
      validateOnMount
      validateOnChange
      validateOnBlur
    >
      {(formikProps) => (
        <Form className="space-y-6">
          {nodeData.predefined_properties.map((property: any) => (
            <Field key={property.id} name={property.id}>
              {({ field, form }: any) => renderField(property, field, form)}
            </Field>
          ))}
        </Form>
      )}
    </Formik>
  );
}

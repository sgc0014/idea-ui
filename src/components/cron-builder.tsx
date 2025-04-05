import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select/select";
import { CRON_OPTIONS, FIELD_TOOLTIPS } from "@/utilities/cron_builder_options";
import { Input } from "@/components/ui/input";
import { useCronBuilder } from "@/hooks/use-cron-builder";
import { LabelWithTooltip } from "@/components/ui/label-with-tooltip";

interface CronBuilderProps {
  onChange: (cronExpression: string, isValid: boolean) => void;
}

export function CronBuilder({ onChange }: CronBuilderProps) {
  const [scheduleType, setScheduleType] = useState<string>("");
  const [minute, setMinute] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [dayOfWeek, setDayOfWeek] = useState<string>("");
  const [dayOfMonth, setDayOfMonth] = useState<string>("");
  const [timeZone, setTimeZone] = useState<string>("UTC");
  const [cronExpression, setCronExpression] = useState("");
  const [cronDescription, setCronDescription] = useState("");

  const { generateCronExpression, validateCronExpression } = useCronBuilder();

  // Reset other fields when schedule type changes
  const handleScheduleTypeChange = (value: string) => {
    setScheduleType(value);
    setMinute("");
    setTime("");
    setDayOfWeek("");
    setDayOfMonth("");
    setCronExpression("");
    setCronDescription("");
  };

  // Effect to handle dropdown-based cron generation
  useEffect(() => {
    if (scheduleType && scheduleType !== "custom") {
      // Check required fields based on schedule type
      const hasRequiredFields = () => {
        switch (scheduleType) {
          case "every_hour":
            return minute !== "";
          case "every_day":
            return time !== "";
          case "every_week":
            return time !== "" && dayOfWeek !== "";
          case "every_month":
            return time !== "" && dayOfMonth !== "";
          default:
            return false;
        }
      };

      // Only generate expression if all required fields are present
      if (hasRequiredFields()) {
        const expression = generateCronExpression({
          scheduleType,
          minute,
          time,
          dayOfWeek,
          dayOfMonth,
        });
        onChange(expression, true);
      } else {
        onChange("", false); // Clear expression if required fields are missing
      }
    }
  }, [scheduleType, minute, time, dayOfWeek, dayOfMonth]);

  // Effect to handle custom cron validation
  useEffect(() => {
    if (scheduleType === "custom" && cronExpression) {
      const { isValid, description } = validateCronExpression(cronExpression);
      setCronDescription(description);
      onChange(cronExpression, cronExpression != "" && isValid);
    }
  }, [cronExpression, scheduleType]);

  const renderDynamicFields = () => {
    switch (scheduleType) {
      case "custom":
        return (
          <div className="space-y-2">
            <LabelWithTooltip
              label="Cron Expression"
              tooltip={FIELD_TOOLTIPS.cronExpression}
              required
            />
            <Input
              value={cronExpression}
              onChange={(e) => {
                setCronExpression(e.target.value);
                onChange(e.target.value, e.target.value != "");
              }}
              placeholder="* * * * *"
              className="bg-transparent h-9"
            />
            {cronDescription && (
              <div className="text-sm text-gray-500">{cronDescription}</div>
            )}
          </div>
        );

      case "every_hour":
        return (
          <div className="space-y-2">
            <LabelWithTooltip
              label="Minute of the Hour"
              tooltip={FIELD_TOOLTIPS.minute}
              required
            />
            <Select value={minute} onValueChange={setMinute}>
              <SelectTrigger
                className={
                  !minute ? "bg-transparent text-gray-400" : "bg-transparent"
                }
              >
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="max-h-[200px] bg-background-second">
                {CRON_OPTIONS.minuteOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case "every_day":
        return (
          <div className="space-y-2">
            <LabelWithTooltip
              label="Time of Day"
              tooltip={FIELD_TOOLTIPS.timeOfDay}
              required
            />
            <Select value={time} onValueChange={setTime}>
              <SelectTrigger
                className={
                  !time ? "bg-transparent text-gray-400" : "bg-transparent"
                }
              >
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]  bg-background">
                {CRON_OPTIONS.timeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case "every_week":
        return (
          <>
            <div className="space-y-2">
              <LabelWithTooltip
                label="Day of Week"
                tooltip={FIELD_TOOLTIPS.dayOfWeek}
                required
              />
              <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
                <SelectTrigger
                  className={
                    !dayOfWeek
                      ? "bg-transparent text-gray-400"
                      : "bg-transparent"
                  }
                >
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent className="max-h-[200px]  bg-background">
                  {CRON_OPTIONS.daysOfWeek.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <LabelWithTooltip
                label="Time of Day"
                tooltip={FIELD_TOOLTIPS.timeOfDay}
                required
              />
              <Select value={time} onValueChange={setTime}>
                <SelectTrigger
                  className={
                    !time ? "bg-transparent text-gray-400" : "bg-transparent"
                  }
                >
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent className="max-h-[200px]  bg-background">
                  {CRON_OPTIONS.timeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        );

      case "every_month":
        return (
          <>
            <div className="space-y-2">
              <LabelWithTooltip
                label="Day of Month"
                tooltip={FIELD_TOOLTIPS.dayOfMonth}
                required
              />
              <Select value={dayOfMonth} onValueChange={setDayOfMonth}>
                <SelectTrigger
                  className={
                    !dayOfMonth
                      ? "bg-transparent text-gray-400"
                      : "bg-transparent"
                  }
                >
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent className="max-h-[200px]  bg-background">
                  {CRON_OPTIONS.daysOfMonth.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <LabelWithTooltip
                label="Time of Day"
                tooltip={FIELD_TOOLTIPS.timeOfDay}
                required
              />
              <Select value={time} onValueChange={setTime}>
                <SelectTrigger
                  className={
                    !time ? "bg-transparent text-gray-400" : "bg-transparent"
                  }
                >
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent className="max-h-[200px]  bg-background">
                  {CRON_OPTIONS.timeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <LabelWithTooltip
          label="Schedule Type"
          tooltip={FIELD_TOOLTIPS.scheduleType}
          required
        />
        <Select value={scheduleType} onValueChange={handleScheduleTypeChange}>
          <SelectTrigger
            className={
              !scheduleType ? "bg-transparent text-gray-400" : "bg-transparent"
            }
          >
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent className="bg-background">
            {CRON_OPTIONS.scheduleTypes.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {renderDynamicFields()}

      <div className="space-y-2">
        <LabelWithTooltip
          label="Time Zone"
          tooltip={FIELD_TOOLTIPS.timeZone}
          required
        />
        <Select value={timeZone} onValueChange={setTimeZone}>
          <SelectTrigger
            className={
              !timeZone ? "bg-transparent text-gray-400" : "bg-transparent"
            }
          >
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent className="max-h-[200px]  bg-background">
            {CRON_OPTIONS.timeZones.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

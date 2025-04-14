import cronstrue from "cronstrue";
import { getTimezoneOffsetMinutes } from "@/utilities/timezone-constants";

interface UseCronBuilderReturn {
  generateCronExpression: (params: {
    scheduleType: string;
    minute?: string;
    time?: string;
    dayOfWeek?: string;
    dayOfMonth?: string;
  }) => string;
  validateCronExpression: (expression: string) => {
    isValid: boolean;
    description: string;
  };
  convertTimeToUTC: (time: string, timezone: string) => string;
}

export function useCronBuilder(): UseCronBuilderReturn {
  const generateCronExpression = ({
    scheduleType,
    minute,
    time,
    dayOfWeek,
    dayOfMonth,
  }: {
    scheduleType: string;
    minute?: string;
    time?: string;
    dayOfWeek?: string;
    dayOfMonth?: string;
  }): string => {
    if (!scheduleType) return "";

    switch (scheduleType) {
      case "every_hour":
        return minute ? `${minute} * * * *` : "0 * * * *";

      case "every_day": {
        if (!time) return "0 0 * * *";
        const [hour, min] = time.split(":");
        return `${min} ${hour} * * *`;
      }

      case "every_week": {
        if (!time || !dayOfWeek) return "0 0 * * 0";
        const [hour, min] = time.split(":");
        return `${min} ${hour} * * ${dayOfWeek}`;
      }

      case "every_month": {
        if (!time || !dayOfMonth) return "0 0 1 * *";
        const [hour, min] = time.split(":");
        return `${min} ${hour} ${dayOfMonth} * *`;
      }

      case "custom":
        return "* * * * *";

      default:
        return "";
    }
  };

  const validateCronExpression = (expression: string) => {
    if (!expression) {
      return {
        isValid: false,
        description: "Please enter a cron expression",
      };
    }

    try {
      const description = cronstrue.toString(expression);
      return {
        isValid: true,
        description,
      };
    } catch (error) {
      console.error(error);
      return {
        isValid: false,
        description: "Invalid cron expression",
      };
    }
  };

  /**
   * Convert time from a specific timezone to UTC
   * @param time Time in format "HH:MM"
   * @param timezone Timezone string (e.g., "UTC", "America/New_York")
   * @returns Time in UTC in format "HH:MM"
   */
  const convertTimeToUTC = (time: string, timezone: string): string => {
    if (!time) return time;

    try {
      // Parse the time (format: "HH:mm")
      const [hourStr, minuteStr] = time.split(":");
      const hour = parseInt(hourStr, 10);
      const min = parseInt(minuteStr, 10);

      // Create date in the selected timezone
      const date = new Date();
      date.setHours(hour, min, 0, 0);

      // Get the timezone offset for the selected timezone
      const selectedTimezoneOffset = getTimezoneOffsetMinutes(timezone);
      const localTimezoneOffset = new Date().getTimezoneOffset();

      // Convert to UTC by adjusting for timezone difference
      const utcDate = new Date(
        date.getTime() - (selectedTimezoneOffset + localTimezoneOffset) * 60000
      );

      // Format back to "HH:mm"
      const utcHour = utcDate.getHours().toString().padStart(2, "0");
      const utcMinute = utcDate.getMinutes().toString().padStart(2, "0");
      return `${utcHour}:${utcMinute}`;
    } catch (error) {
      console.error("Error converting time to UTC:", error);
      // Fall back to original time if conversion fails
      return time;
    }
  };

  return {
    generateCronExpression,
    validateCronExpression,
    convertTimeToUTC,
  };
}

import cronstrue from "cronstrue";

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

  return {
    generateCronExpression,
    validateCronExpression,
  };
}

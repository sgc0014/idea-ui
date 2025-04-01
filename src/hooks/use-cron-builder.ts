import cronstrue from 'cronstrue';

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
    switch (scheduleType) {
      case 'every_hour':
        return `${minute} * * * *`;
      
      case 'every_day': {
        const [hour, min] = time?.split(':') || ['*', '*'];
        return `${min} ${hour} * * *`;
      }
      
      case 'every_week': {
        const [hour, min] = time?.split(':') || ['*', '*'];
        return `${min} ${hour} * * ${dayOfWeek}`;
      }
      
      case 'every_month': {
        const [hour, min] = time?.split(':') || ['*', '*'];
        return `${min} ${hour} ${dayOfMonth} * *`;
      }

      default:
        return '* * * * *';
    }
  };

  const validateCronExpression = (expression: string) => {
    if (!expression) {
      return {
        isValid: false,
        description: 'Please enter a cron expression'
      };
    }

    try {
      const description = cronstrue.toString(expression);
      return {
        isValid: true,
        description
      };
    } catch (error) {
      return {
        isValid: false,
        description: 'Invalid cron expression'
      };
    }
  };

  return {
    generateCronExpression,
    validateCronExpression
  };
} 
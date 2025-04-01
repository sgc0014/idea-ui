export const CRON_OPTIONS = {
  scheduleTypes: [
    { value: 'every_hour', label: 'Every Hour' },
    { value: 'every_day', label: 'Every Day' },
    { value: 'every_week', label: 'Every Week' },
    { value: 'every_month', label: 'Every Month' },
    { value: 'custom', label: 'Custom' },
  ],
  
  minuteOptions: Array.from({ length: 60 }, (_, i) => ({
    value: i.toString(),
    label: i.toString().padStart(2, '0')
  })),

  timeOptions: Array.from({ length: 24 }, (_, hour) => 
    Array.from({ length: 4 }, (_, quarterHour) => {
      const h = hour.toString().padStart(2, '0');
      const m = (quarterHour * 15).toString().padStart(2, '0');
      return {
        value: `${h}:${m}`,
        label: `${h}:${m}`
      };
    })
  ).flat(),

  daysOfWeek: [
    { value: '0', label: 'Sunday' },
    { value: '1', label: 'Monday' },
    { value: '2', label: 'Tuesday' },
    { value: '3', label: 'Wednesday' },
    { value: '4', label: 'Thursday' },
    { value: '5', label: 'Friday' },
    { value: '6', label: 'Saturday' },
  ],

  daysOfMonth: Array.from({ length: 31 }, (_, i) => ({
    value: (i + 1).toString(),
    label: (i + 1).toString()
  })),

  timeZones: [
    { value: 'UTC', label: 'UTC' },
    { value: 'GMT', label: 'GMT' },
    { value: 'America/New_York', label: 'Eastern Time (ET)' },
    { value: 'America/Chicago', label: 'Central Time (CT)' },
    { value: 'America/Denver', label: 'Mountain Time (MT)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
    { value: 'America/Anchorage', label: 'Alaska Time' },
    { value: 'Pacific/Honolulu', label: 'Hawaii Time' },
    { value: 'Europe/London', label: 'British Time (BST)' },
    { value: 'Europe/Paris', label: 'Central European Time (CET)' },
    { value: 'Europe/Moscow', label: 'Moscow Time (MSK)' },
    { value: 'Asia/Dubai', label: 'Gulf Time (GST)' },
    { value: 'Asia/Shanghai', label: 'China Time (CST)' },
    { value: 'Asia/Tokyo', label: 'Japan Time (JST)' },
    { value: 'Australia/Sydney', label: 'Australian Eastern Time (AET)' },
    { value: 'Pacific/Auckland', label: 'New Zealand Time (NZT)' }
  ]
}; 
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
    { value: 'America/New_York', label: 'Eastern Time' },
    { value: 'America/Chicago', label: 'Central Time' },
    { value: 'America/Denver', label: 'Mountain Time' },
    { value: 'America/Los_Angeles', label: 'Pacific Time' },
    // Add more as needed
  ]
}; 
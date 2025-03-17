
export interface Automation {
    id: string;
    name: string;
    last_executed: string | null;
    last_modified: string;
    run_status: 'scheduled' | 'error' | 'inactive';
    created_by: {
      name: string;
      avatar?: string;
    };
    is_active: boolean;
  }
  
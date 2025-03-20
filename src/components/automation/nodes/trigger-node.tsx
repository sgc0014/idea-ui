import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';

export function TriggerNode({ data }: { data: any }) {
  
  return (
    <div 
      className={cn(
        "w-[240px] h-[70px] p-3 rounded-lg shadow-sm cursor-pointer",
        "bg-white flex items-center justify-between",
        "border-2 border-transparent hover:border-primary/50",
        "bg-gradient-to-r from-transparent to-transparent",
        "hover:bg-gradient-to-r hover:from-primary/5 hover:to-blue-400/5",
        "[border-image:linear-gradient(102.88deg,#4E22FF,#1BCCFE)_1]"
      )}
    >
      <div className="flex items-center gap-2">
        <img 
          src="/images/automation/schedule.svg"
          className="w-4 h-4"
          alt=""
        />
        <span className="text-sm font-medium">Add Trigger</span>
      </div>
      <div 
        className="p-1 rounded-full hover:bg-gray-100"
        onClick={(e) => {
          console.log("CLICKED ON SIDEBAR")
          e.stopPropagation();
          setIsSidebarOpen(true);
        }}
      >
        <Plus className="w-4 h-4 text-gray-500" />
      </div>
    </div>
  );
} 
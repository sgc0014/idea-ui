import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { useAutomation } from '@/contexts/automation-context';
import TriggerSvg from '../../../../public/images/triggerSvg';
import { Position } from 'reactflow';
import { Handle } from 'reactflow';

export function TriggerNode({ data }: { data: any }) {
  const { setOpen } = useSidebar();
  const { setActiveNodeType } = useAutomation();

  return (
    <div 
      className={cn(
        "w-[240px] h-[70px] p-3 rounded-lg border-border border-2 shadow-sm cursor-pointer justify-center",
        "bg-background flex items-center text-gray-500",
        "relative before:absolute before:inset-0 before:rounded-full",
        "before:[mask-image:linear-gradient(102.88deg,#4E22FF,#1BCCFE)]"
      )}    
      onClick={() => {
        setOpen(true);
        setActiveNodeType('trigger');
      }}
    >
      <div className="flex items-center gap-2">
        <TriggerSvg className="w-4 h-4" />
        <span className="text-sm font-medium">Add Trigger</span>
        <Handle type="source" position={Position.Right} />
      </div>
    </div>
  );
} 
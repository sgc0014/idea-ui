import { Handle, Position } from 'reactflow';
import CubeSvg from '../../../../public/images/cubeSvg';
import { useTheme } from 'next-themes';
import { Plus } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { useAutomation } from '@/contexts/automation-context';
import { cn } from '@/lib/utils';

export function ActionNode({ id, data }: { id: string; data: any }) {
  const { theme } = useTheme();
  const { setOpen } = useSidebar(); 
  const { setActiveNodeType, activeNodeId, setActiveNodeId } = useAutomation();

  return (
    <>
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !rounded-sm !bg-white !border-2"
      />
      <div 
        className={cn(
          "w-[240px] h-[70px] rounded-lg cursor-pointer",
          "bg-white",
          "border-2 relative",
          activeNodeId === id 
            ? "border-transparent bg-gradient-to-r from-[#4E22FF] to-[#1BCCFE] p-[2px]"
            : "border-border hover:border-transparent hover:bg-gradient-to-r hover:from-[#4E22FF] hover:to-[#1BCCFE] hover:p-[2px]"
        )}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
          setActiveNodeType('action');
          setActiveNodeId(id);
        }}
      >
        <div className={cn(
          "flex items-center gap-2 w-full h-full rounded-[6px] bg-white px-3",
          "flex items-center justify-between"
        )}>
          {data.icon && (
            <img 
              src={theme === 'dark' ? data.icon.dark : data.icon.light} 
              className="w-4 h-4"
              alt=""
            />
          )}
          <span className="text-sm font-medium">{data.label}</span>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !rounded-sm !bg-white !border-2"
      />
    </>
  );
} 
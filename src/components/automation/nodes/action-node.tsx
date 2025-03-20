import { Handle, Position } from 'reactflow';
import CubeSvg from '../../../../public/images/cubeSvg';
import { useTheme } from 'next-themes';
import { Plus } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { useAutomation } from '@/contexts/automation-context';

export function ActionNode({ data }: { data: any }) {
  const { theme } = useTheme();
  const { setOpen } = useSidebar(); 
  const { setActiveNodeType } = useAutomation();

  return (
    <div 
      className="bg-white border rounded-lg p-3 shadow-sm cursor-pointer"
      onClick={() => {
        setOpen(true);
        setActiveNodeType('action');
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {data.icon && (
            <img 
              src={theme === 'dark' ? data.icon.dark : data.icon.light} 
              className="w-4 h-4"
              alt=""
            />
          )}
          <div 
            className="p-1 rounded-full hover:bg-gray-100"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <Plus className="w-4 h-4 text-gray-500" />
          </div>
          <span className="text-sm font-medium">{data.label}</span>
          <Handle type="source" position={Position.Right} />
          <Handle type="target" position={Position.Left} />
        </div>
      </div>
    </div>
  );
} 
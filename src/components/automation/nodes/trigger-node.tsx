import { Handle, Position } from 'reactflow';
import WandSvg from '../../../../public/images/wandSvg';

export function TriggerNode() {
  return (
    <>
      <div className="absolute -top-10 left-0">
        <div className="flex items-center gap-2 px-3 py-0.5 rounded-md bg-[hsl(var(--automation-trigger-bg))]/20 border border-[hsl(var(--automation-trigger-border))]">
          <WandSvg className="w-4 h-4 text-[hsl(var(--automation-trigger-text))]" />
          <span className="font-inter font-medium text-sm leading-6 text-[hsl(var(--automation-trigger-text))]">
            Trigger
          </span>
        </div>
      </div>
      <div className="w-[300px] bg-white rounded-lg border border-gray-200">
        <div className="p-4 text-center text-gray-500 text-sm">
          Drag and drop a trigger component here
        </div>
        <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-gray-400" />
      </div>
    </>
  );
} 
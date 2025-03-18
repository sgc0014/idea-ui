import { Handle, Position } from 'reactflow';
import CubeSvg from '../../../../public/images/cubeSvg';

export function ActionNode() {
  return (
    <>
      <div className="absolute -top-10 left-0">
        <div className="flex items-center gap-2 px-3 py-0.5 rounded-md bg-[hsl(var(--automation-action-bg))]/20 border border-[hsl(var(--automation-action-border))]">
          <CubeSvg className="w-4 h-4 text-[hsl(var(--automation-action-text))]" />
          <span className="font-inter font-medium text-sm leading-6 text-[hsl(var(--automation-action-text))]">
            Action
          </span>
        </div>
      </div>
      <div className="w-[300px] bg-white rounded-lg border border-gray-200">
        <div className="p-4 text-center text-gray-500 text-sm">
          Drag and drop an action component here
        </div>
        <Handle type="target" position={Position.Top} className="w-2 h-2 bg-gray-400" />
        <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-gray-400" />
      </div>
    </>
  );
} 
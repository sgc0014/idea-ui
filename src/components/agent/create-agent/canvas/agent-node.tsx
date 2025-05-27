import { Handle, Position } from '@xyflow/react';
import { memo } from 'react';

import { useAgent } from '@/contexts/agent-context';
import { cn } from '@/lib/utils';
import SmallAgentSvg from '../../../../../public/images/smallAgentSvg';
import { AgentNodeToolbar } from './node-toolbar/node-toolbar';

const AgentNode = ({ id, data }: { id: string; data: any }) => {
  const { setSelectedNode, selectedNode, setConfigurationPanelOpen, setHoverAgent } = useAgent();

  return (
    <>
      <div
        className={cn(
          'w-[240px] h-[80px] rounded-lg cursor-pointer',
          'bg-background',
          'border-2 relative',
          selectedNode?.id === id
            ? 'border-transparent border-[0px] bg-gradient-to-r from-automation-node-border-from to-automation-node-border-to p-[2px]'
            : 'border-border hover:border-[0px] hover:border-transparent hover:bg-gradient-to-r hover:from-automation-node-border-from hover:to-automation-node-border-to hover:p-[1px]',
          'trigger-node'
        )}
        onClick={e => {
          e.stopPropagation();
          setSelectedNode(data);
          setConfigurationPanelOpen({
            id,
          });
        }}
        onMouseEnter={() => {
          setHoverAgent(data);
        }}
        onMouseLeave={() => {
          setHoverAgent(null);
        }}
      >
        <div
          className={cn(
            `flex items-center w-full h-full rounded-[6px] bg-automation-trigger-bg px-3`,
            `flex-col items-start justify-center`
          )}
        >
          <div className="flex w-full justify-center items-center gap-2">
            <SmallAgentSvg />
            <span className="text-sm font-medium">{data.agentName}</span>
          </div>
        </div>
      </div>
      <AgentNodeToolbar data={data || null} onDelete={() => {}} nodeId={id} />

      {data.isRootLevel ? (
        <>
          <Handle
            id={id + '-left'}
            type="target"
            position={Position.Left}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !z-[5]"
          />

          <Handle
            id={id + '-right'}
            type="source"
            position={Position.Right}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !z-[5]"
          />

          <Handle
            id={id + '-bottom'}
            type="source"
            position={Position.Bottom}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !z-[5]"
          />
        </>
      ) : (
        <>
          <Handle
            id={id + '-top'}
            type="target"
            position={Position.Top}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !z-[5]"
          />
          <Handle
            id={id + '-bottom'}
            type="source"
            position={Position.Bottom}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !z-[5]"
          />
        </>
      )}
    </>
  );
};

export default memo(AgentNode);

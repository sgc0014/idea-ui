import { Avatar } from '@/components/ui/avatar';
import {
  AgentStep,
  useDeleteCSVExport,
  useDownloadCSV,
  useDownloadCSVStatus,
} from '@/hooks/data-fetching/useConversation';
import { cn } from '@/lib/utils';
import textStyles from '@/styles/components/ui/text.module.css';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  CircleCheckBig,
  Copy,
  Download,
  Settings2,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import AgentSvg from '../../public/images/agentSvg';
import Loader from '../../src/components/ui/loader';
import styles from '../styles/components/chat-content.module.css';
import scrollStyles from '../styles/components/ui/scrollbar.module.css';
import { Button } from './ui/button';
import { Tooltip } from './ui/tooltip';
import { Base } from './ui/typography';
import { AgentCharts } from './agent-charts/agent-charts';
import React from 'react';
import { useRouter } from 'next/router';
import { useToast } from '@/hooks/use-toast';

export type Message = {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  status?: 'thinking' | 'error' | 'cancelled';
  steps?: AgentStep[];
  image?: string;
  originalMessage?: string;
};

interface ChatMessagesProps {
  messages: Message[];
  onRegenerate?: (message: string) => void;
  setAgentStepData?: ({ name, output }: { name: string; output: string }) => void;
  isPollingEnabled?: boolean;
  isNewChat?: boolean;
  lastAskedMessageId?: string | null;
}

// Helper to extract all tables and non-table segments
function splitContentByTables(html: string) {
  const tableRegex = /<table[\s\S]*?<\/table>/gi;
  const tables = html.match(tableRegex) || [];
  const parts = html.split(tableRegex);
  // parts: [before first table, between tables..., after last table]
  // tables: [table1, table2, ...]
  return { parts, tables };
}

export function ChatMessages({
  messages,
  onRegenerate,
  setAgentStepData,
  isPollingEnabled = false,
  isNewChat = false,
  lastAskedMessageId = null,
}: ChatMessagesProps) {
  const router = useRouter();
  const { toast } = useToast();
  const currentAgentId = router.query.agent as string;
  const currentSessionId = router.query.chat_id as string;
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const [isExporting, setIsExporting] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  // Tab state per message/table index
  const [tabState, setTabState] = useState<Record<string, Record<number, 'table' | 'chart'>>>({});
  const [showFilter, setShowFilter] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [downloadProcessId, setDownloadProcessId] = useState<string>('');
  const [pipelineId, setPipelineId] = useState<string>('');
  const downloadCSVQuery = useDownloadCSV(currentAgentId, currentSessionId);
  const downloadCSVStatusQuery = useDownloadCSVStatus(
    currentAgentId,
    currentSessionId,
    downloadProcessId,
    pipelineId
  );
  const deleteCSVExportMutation = useDeleteCSVExport();

  const isPolling = !!downloadProcessId && !!pipelineId && !downloadCSVStatusQuery.data?.data?.done;

  // Find the assistant message that follows the last asked message
  const getLastAskedAssistantMessage = () => {
    if (!lastAskedMessageId) return null;
    const lastAskedIndex = messages.findIndex(m => m.id === lastAskedMessageId);
    if (lastAskedIndex === -1) return null;
    const nextMessage = messages[lastAskedIndex + 1];
    return nextMessage?.role === 'assistant' ? nextMessage : null;
  };

  const lastAskedAssistantMessage = getLastAskedAssistantMessage();

  const toggleSteps = (messageId: string) => {
    setExpandedSteps(prev => ({
      ...prev,
      [messageId]: !prev[messageId],
    }));
  };

  const handleExportTable = async (content: string, message: Message) => {
    console.log('handleExportTable', content, message);
    setIsExporting(true);
    try {
      // Get the process ID from the message steps
      const processId =
        message.steps?.find(step => step.type === 'final_message')?.process_id ||
        message.steps?.[0]?.process_id ||
        '';

      // Call the API with the process ID
      const result = await downloadCSVQuery.mutateAsync({ processId });

      if (result?.data) {
        const { data_process_required, process_id, export_pipeline_run_id } = result.data;
        console.log(
          'data_process_required',
          data_process_required,
          process_id,
          export_pipeline_run_id
        );

        if (data_process_required && process_id && export_pipeline_run_id) {
          // If data processing is required, start polling with the process ID
          setDownloadProcessId(process_id);
          setPipelineId(export_pipeline_run_id);
        } else {
          // If no data processing required, use existing UI approach
          const parser = new DOMParser();
          const doc = parser.parseFromString(content, 'text/html');
          const tables = doc.getElementsByTagName('table');

          if (tables.length > 0) {
            const csvRows = [];
            const table = tables[0];

            // Get headers
            const headers: any[] = [];
            const headerCells = table.querySelectorAll('th');
            headerCells.forEach((cell: any) => headers.push(`"${cell.textContent.trim()}"`));
            if (headers.length > 0) csvRows.push(headers.join(','));

            // Get data rows
            const rows = table.querySelectorAll('tr');
            rows.forEach(row => {
              const dataCells = row.querySelectorAll('td');
              if (dataCells.length > 0) {
                const rowData: any[] = [];
                dataCells.forEach((cell: any) => rowData.push(`"${cell.textContent.trim()}"`));
                csvRows.push(rowData.join(','));
              }
            });

            // Create and download CSV file
            const csvContent = csvRows.join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'table_data.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        }
      }
    } catch (error) {
      console.error('Error exporting table:', error);
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    const status = downloadCSVStatusQuery.data?.data;
    if (status?.done && status.pre_signed_url) {
      const link = document.createElement('a');
      link.setAttribute('href', status.pre_signed_url);
      link.setAttribute('download', 'table_data.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Delete the export after download
      if (downloadProcessId) {
        deleteCSVExportMutation.mutate({ process_id: downloadProcessId });
      }

      setDownloadProcessId('');
    }
  }, [downloadCSVStatusQuery.data?.data, downloadProcessId, deleteCSVExportMutation]);

  // Add new effect for showing toast when polling starts
  useEffect(() => {
    if (downloadProcessId && pipelineId) {
      toast({
        title: 'Download Started',
        description:
          'Your file is being processed. It will be downloaded automatically when ready.',
      });
    }
  }, [downloadProcessId, pipelineId, toast]);

  const handleCopyContent = async (content: string, messageId: string) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;

    // Add border styles to table elements
    const tables = tempDiv.getElementsByTagName('table');
    for (const table of tables) {
      table.style.borderCollapse = 'collapse';
      table.style.width = '100%';

      const cells = table.getElementsByTagName('td');
      const headers = table.getElementsByTagName('th');

      [...cells, ...headers].forEach(cell => {
        cell.style.border = '1px solid black';
        cell.style.padding = '8px';
      });
    }

    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    const htmlContent = tempDiv.innerHTML;

    try {
      // Create a clipboard item with both text and HTML formats
      const clipboardItem = new ClipboardItem({
        'text/plain': new Blob([textContent], { type: 'text/plain' }),
        'text/html': new Blob([htmlContent], { type: 'text/html' }),
      });

      await navigator.clipboard.write([clipboardItem]);
    } catch (err) {
      // Fallback to text-only copy if rich copy fails
      console.log('error while copying', err);
      await navigator.clipboard.writeText(textContent);
    }

    setCopiedMessageId(messageId);
    setTimeout(() => setCopiedMessageId(null), 1000);
  };

  const getAnimatedContent = (content: string) => {
    // Create a temporary div to parse the HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;

    // Function to process text nodes
    const processTextNode = (node: Text) => {
      const phrases = node.textContent?.match(/[^.!?]+[.!?]+/g) || [node.textContent || ''];
      const span = document.createElement('span');
      span.innerHTML = phrases
        .map(
          (phrase, index) =>
            `<span style="opacity: 0; animation: fadeIn 0.5s ease-in forwards; animation-delay: ${
              index * 0.2
            }s">${phrase.trim()}</span>`
        )
        .join(' ');
      node.parentNode?.replaceChild(span, node);
    };

    // Function to traverse nodes
    const traverseNodes = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
        processTextNode(node as Text);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        // Skip processing for certain elements
        const skipElements = ['table', 'thead', 'tbody', 'tr', 'th', 'td', 'pre', 'code'];
        if (!skipElements.includes((node as Element).tagName.toLowerCase())) {
          Array.from(node.childNodes).forEach(traverseNodes);
        }
      }
    };

    // Process all nodes
    Array.from(tempDiv.childNodes).forEach(traverseNodes);

    return tempDiv.innerHTML;
  };

  return (
    <div
      className={cn(
        'flex-1 overflow-x-hidden overflow-y-auto p-0 max-w-[calc(100%-1px)] space-y-6',
        scrollStyles.scrollbarStyle
      )}
    >
      {messages.map((message, index) => {
        // Find the user message that precedes this message
        const userMessage = messages
          .slice(0, index)
          .reverse()
          .find(m => m.role === 'user');
        const isTabsEnabled =
          message.role === 'assistant' && message.content && message.content.includes('<table');
        const shouldAnimate = isNewChat && message.id === lastAskedAssistantMessage?.id;
        let multiTableContent: React.ReactNode = null;
        if (isTabsEnabled) {
          const { parts, tables } = splitContentByTables(message.content);

          multiTableContent = (
            <>
              {tables.map((table, idx): React.ReactNode => {
                const selectedTab = tabState[message.id]?.[idx] || 'table';
                return (
                  <div key={idx} className="mb-4">
                    {/* Non-table content before this table */}
                    {parts[idx] && (
                      <div className="space-y-2 text-text mb-2">
                        <div
                          className={`text-sm sm:text-base leading-6 ${styles.chatContent}`}
                          dangerouslySetInnerHTML={{
                            __html: shouldAnimate ? getAnimatedContent(parts[idx]) : parts[idx],
                          }}
                        />
                      </div>
                    )}
                    {/* Tabs UI */}
                    <div className="flex items-center justify-between">
                      {/* Tabs */}
                      <div className="flex gap-2">
                        <button
                          className={cn(
                            'px-3 py-1 text-sm font-medium rounded-t-md',
                            selectedTab === 'table'
                              ? 'bg-gray-50 text-primary'
                              : 'bg-transparent text-gray-500'
                          )}
                          style={{ border: 'none' }}
                          onClick={() =>
                            setTabState(prev => ({
                              ...prev,
                              [message.id]: { ...prev[message.id], [idx]: 'table' },
                            }))
                          }
                        >
                          Table
                        </button>
                        <button
                          className={cn(
                            'px-3 py-1 text-sm font-medium rounded-t-md',
                            selectedTab === 'chart'
                              ? 'bg-gray-50 text-primary'
                              : 'bg-transparent text-gray-500'
                          )}
                          style={{ border: 'none' }}
                          onClick={() =>
                            setTabState(prev => ({
                              ...prev,
                              [message.id]: { ...prev[message.id], [idx]: 'chart' },
                            }))
                          }
                        >
                          Chart
                        </button>
                      </div>
                      {/* Buttons */}
                      {selectedTab === 'chart' && (
                        <div className="flex gap-2 mb-2">
                          <button
                            type="button"
                            className={cn(
                              'flex items-center px-3 py-1 border rounded text-xs font-medium',
                              showEdit
                                ? 'text-gray-700 bg-gray-100'
                                : 'text-gray-700 hover:bg-gray-50'
                            )}
                            onClick={() => {
                              setShowEdit(v => !v);
                              if (!showEdit) {
                                setShowFilter(false);
                              }
                            }}
                          >
                            <Settings2 className="mr-1 h-4 w-4" />
                            Edit
                          </button>
                          {/* <button
                            type="button"
                            className={cn(
                              "flex items-center px-3 py-1 border rounded text-xs font-medium",
                              showFilter
                                ? "text-gray-700 bg-gray-100"
                                : "text-gray-700 hover:bg-gray-50"
                            )}
                            onClick={() => {
                              setShowFilter((v) => !v);
                              if (!showFilter) {
                                setShowEdit(false);
                              }
                            }}
                          >
                            <FilterIcon className="mr-1 h-4 w-4" />
                            Filter
                          </button> */}
                        </div>
                      )}
                    </div>
                    {/* Tab content */}
                    <div className="space-y-2 text-text bg-gray-50 rounded-b-md p-4 -mt-1">
                      {selectedTab === 'table' && table && (
                        <div
                          className={`text-sm sm:text-base bg-white dark:bg-background leading-6 ${styles.chatContent}`}
                          dangerouslySetInnerHTML={{
                            __html: shouldAnimate ? getAnimatedContent(table) : table,
                          }}
                        />
                      )}
                      {selectedTab === 'chart' && (
                        <div className="text-sm sm:text-base leading-6 text-gray-400">
                          <AgentCharts
                            showFilter={showFilter}
                            setShowFilter={setShowFilter}
                            showEdit={showEdit}
                            setShowEdit={setShowEdit}
                            agentId={currentAgentId}
                            sessionId={currentSessionId}
                            processId={
                              message.steps?.find(step => step.type === 'final_message')
                                ?.process_id ||
                              message.steps?.[0]?.process_id ||
                              ''
                            }
                            userMessage={userMessage?.content || ''}
                            stepOutput={
                              message.steps?.find(step => step.type === 'final_message')
                                ?.step_output || ''
                            }
                            tableDataHtml={table}
                          />
                        </div>
                      )}
                    </div>
                    {/* Export and Copy buttons for each table */}
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-2 mt-2">
                        <Tooltip message={<p>Export table</p>} side="bottom">
                          <Button
                            variant="icon_rounded"
                            size="icon"
                            disabled={isExporting || isPolling}
                            onClick={() => handleExportTable(table, message)}
                          >
                            {isExporting || isPolling ? (
                              <Loader size={20} />
                            ) : (
                              <Download className="h-5 w-5" />
                            )}
                          </Button>
                        </Tooltip>
                        <Tooltip message={<p>Copy</p>} side="bottom">
                          <Button
                            variant="icon_rounded"
                            size="icon"
                            onClick={() => handleCopyContent(table, message.id)}
                          >
                            {copiedMessageId === message.id ? (
                              <Check className="h-5 w-5" />
                            ) : (
                              <Copy className="h-5 w-5" />
                            )}
                          </Button>
                        </Tooltip>
                      </div>
                    )}
                  </div>
                );
              })}
              {/* Any trailing non-table content after the last table */}
              {parts[tables.length] && (
                <div className="space-y-2 text-text mb-2">
                  <div
                    className={`text-sm sm:text-base leading-6 ${styles.chatContent}`}
                    dangerouslySetInnerHTML={{
                      __html: shouldAnimate
                        ? getAnimatedContent(parts[tables.length])
                        : parts[tables.length],
                    }}
                  />
                </div>
              )}
            </>
          );
        }
        return (
          <div
            key={message.id}
            className={cn(
              'flex mx-auto w-full',
              message.role === 'user' ? 'flex-row-reverse gap-3' : 'flex-row'
            )}
          >
            <div className="flex items-center"></div>
            {message.role === 'assistant' ? (
              <>
                <Avatar className="h-10 w-10 bg-transparent border flex justify-center items-center rounded-full">
                  <AgentSvg animate={message.status === 'thinking'} />
                </Avatar>
              </>
            ) : (
              <Avatar className={cn('h-10 w-10 bg-gray-500')} />
            )}
            <div
              className={cn(
                'rounded-xl p-4 pt-0 pl-3 flex-1 w-full',
                message.role === 'user' ? 'py-3 bg-primary/10' : 'pr-10'
              )}
            >
              {message.role === 'assistant' && message.status !== 'cancelled' && (
                <>
                  {message.status === 'thinking' && (
                    <div
                      className={`inline-flex ${textStyles.text_animation} text-center font-medium mt-2 mb-4`}
                    >
                      Thinking...
                    </div>
                  )}
                  <ChatSteps
                    steps={message.steps}
                    messageId={message.id}
                    expandedSteps={expandedSteps}
                    toggleSteps={toggleSteps}
                    setAgentStepData={setAgentStepData}
                    isPollingEnabled={isPollingEnabled}
                  />
                </>
              )}
              {message.image && (
                <div className="mb-2">
                  <Image
                    src={message.image}
                    alt="Preview"
                    className="h-20 w-20 object-cover rounded-lg"
                    width={20}
                    height={20}
                  />
                </div>
              )}
              {isTabsEnabled ? (
                <>{multiTableContent}</>
              ) : (
                message.content && (
                  <div className="space-y-2 text-text">
                    {message.role === 'user' ? (
                      <pre
                        className={`text-sm sm:text-base leading-6 whitespace-pre-wrap font-inter ${styles.chatContent}`}
                        style={{ margin: 0, fontFamily: 'inherit' }}
                      >
                        {message.content}
                      </pre>
                    ) : (
                      <div
                        className={`text-sm sm:text-base leading-6 ${styles.chatContent}`}
                        dangerouslySetInnerHTML={{
                          __html:
                            shouldAnimate && message.status !== 'cancelled'
                              ? getAnimatedContent(message.content)
                              : message.content,
                        }}
                      />
                    )}
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-2 mt-2">
                        {message.content.includes('<table') && (
                          <Tooltip message={<p>Export table</p>} side="bottom">
                            <Button
                              variant="icon_rounded"
                              size="icon"
                              disabled={isExporting || isPolling}
                              onClick={() => handleExportTable(message.content, message)}
                            >
                              {isExporting || isPolling ? (
                                <Loader size={20} />
                              ) : (
                                <Download className="h-5 w-5" />
                              )}
                            </Button>
                          </Tooltip>
                        )}
                        <Tooltip message={<p>Copy</p>} side="bottom">
                          <Button
                            variant="icon_rounded"
                            size="icon"
                            onClick={() =>
                              message.content && handleCopyContent(message.content, message.id)
                            }
                          >
                            {copiedMessageId === message.id ? (
                              <Check className="h-5 w-5" />
                            ) : (
                              <Copy className="h-5 w-5" />
                            )}
                          </Button>
                        </Tooltip>
                      </div>
                    )}
                  </div>
                )
              )}
              {message.status === 'error' && (
                <div className="space-y-4">
                  <div className="text-error text-sm">
                    Hmm...something seems to have gone wrong.
                  </div>
                  <div className="text-sm text-gray-500">
                    There was an error generating a response
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (onRegenerate && message.originalMessage) {
                        onRegenerate(message.originalMessage);
                      }
                    }}
                    disabled={!onRegenerate || !message.originalMessage}
                  >
                    Regenerate
                  </Button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface ChatStepsProps {
  steps: Message['steps'];
  messageId: string;
  expandedSteps: Record<string, boolean>;
  toggleSteps: (messageId: string) => void;
  setAgentStepData?: ({ name, output }: { name: string; output: string }) => void;
  isPollingEnabled: boolean;
}

function ChatSteps({
  steps,
  messageId,
  expandedSteps,
  toggleSteps,
  setAgentStepData,
  isPollingEnabled,
}: ChatStepsProps) {
  const [isManuallyExpanded, setIsManuallyExpanded] = useState(false);
  const lastStep = steps?.[steps.length - 1];
  const isAllStepsCompleted = lastStep?.done && lastStep?.type === 'final_message';

  useEffect(() => {
    // Only auto-expand if not manually controlled
    if (isPollingEnabled && !isManuallyExpanded && !isAllStepsCompleted) {
      if (!expandedSteps[messageId]) {
        toggleSteps(messageId);
      }
    }
  }, [
    isPollingEnabled,
    isAllStepsCompleted,
    messageId,
    expandedSteps,
    toggleSteps,
    isManuallyExpanded,
  ]);

  const handleToggleSteps = (messageId: string) => {
    setIsManuallyExpanded(true);
    toggleSteps(messageId);
  };

  if (!isPollingEnabled) return null;

  return (
    <>
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
        `}
      </style>
      <div
        onClick={() => handleToggleSteps(messageId)}
        className="mb-4 p-4 w-full rounded-xl border border-gray-20 hover:cursor-pointer"
      >
        <Button
          variant="ghost"
          size="sm"
          className="w-full flex justify-between items-center p-0 h-auto hover:bg-transparent"
        >
          <div className="flex justify-start items-center gap-3">
            {isAllStepsCompleted ? (
              <CircleCheckBig size={20} className="text-success" />
            ) : (
              <Loader size={20} />
            )}
            <Base className="font-medium text-text">
              Steps {isAllStepsCompleted && steps && `(${steps.length}/${steps.length})`}
            </Base>
          </div>
          {expandedSteps[messageId] ? (
            <ChevronUp className="h-5 w-5 text-gray-500" />
          ) : (
            <ChevronDown className="h-5 w-5 text-gray-500" />
          )}
        </Button>

        {expandedSteps[messageId] && (
          <div className="mt-3 space-y-0">
            {steps?.map((step, index) => {
              const agentStepData = { name: step.step_name, output: step.step_output || '' };

              return (
                <div
                  className="flex mr-4 group rounded-lg py-2 px-4 transition-all"
                  key={index}
                  onClick={e => {
                    e.stopPropagation();
                    setAgentStepData?.(agentStepData);
                  }}
                >
                  <div
                    className="relative flex flex-col items-center mr-3 mt-1"
                    style={{ width: 24 }}
                  >
                    <div className="z-10">
                      {step.done || !isPollingEnabled ? (
                        <CircleCheckBig size={14} className="text-success" />
                      ) : (
                        <Loader size={14} />
                      )}
                    </div>
                    {index < (steps?.length || 0) - 1 && (
                      <div
                        className="absolute left-1/2 border-l-2 border-dashed border-gray-300"
                        style={{
                          top: 18,
                          bottom: -18,
                          transform: 'translateX(-50%)',
                          height: 'calc(100% - 4px)',
                        }}
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {step.type !== 'tool_call' && step.type !== 'agent' && (
                        <>
                          <span className="font-medium text-sm text-gray-700">
                            {step.step_name}
                          </span>
                          {step.agent && (
                            <span className="ml-2 px-2 py-0.5 rounded bg-gray-200 text-xs text-gray-700 align-middle">
                              {step.agent}
                            </span>
                          )}
                          {step.step_output && (
                            <ArrowUpRight
                              size={16}
                              className="text-gray-400 group-hover:text-primary ml-auto"
                            />
                          )}
                        </>
                      )}
                    </div>
                    {step.reasoning && (
                      <div
                        className={`${
                          step.reasoning != '<p></p>' ? 'mt-2' : ''
                        } text-sm text-gray-700 leading-6 ${styles.chatContent}`}
                        dangerouslySetInnerHTML={{
                          __html:
                            isPollingEnabled &&
                            expandedSteps[messageId] &&
                            !isAllStepsCompleted &&
                            !step.done
                              ? step.reasoning
                                  .match(/[^.!?]+[.!?]+/g)
                                  ?.map(
                                    (sentence, i) =>
                                      `<span style="opacity: 0; animation: fadeIn 0.5s ease-in forwards; animation-delay: ${
                                        i * 0.2
                                      }s">${sentence.trim()}</span>`
                                  )
                                  .join(' ') || step.reasoning
                              : step.reasoning,
                        }}
                      />
                    )}
                    {/* Agent type step box */}
                    {step.type === 'agent' &&
                      (step.reasoning === '<p></p>' || step.reasoning === '') && (
                        <div
                          className={`text-sm text-gray-700`}
                          style={{
                            opacity:
                              isPollingEnabled &&
                              expandedSteps[messageId] &&
                              !isAllStepsCompleted &&
                              !step.done
                                ? 0
                                : 1,
                            animation:
                              isPollingEnabled &&
                              expandedSteps[messageId] &&
                              !isAllStepsCompleted &&
                              !step.done
                                ? 'fadeIn 0.5s ease-in forwards'
                                : 'none',
                            animationDelay: '0.2s',
                          }}
                        >
                          {step.step_name}
                        </div>
                      )}
                    {/* Toolcall step_name box with fade-in animation */}
                    {step.type === 'tool_call' &&
                      (() => {
                        const reasoningPhraseCount = step.reasoning
                          ? step.reasoning.split('.').filter(Boolean).length
                          : 0;
                        const shouldAnimate =
                          isPollingEnabled && expandedSteps[messageId] && !isAllStepsCompleted;
                        const style = shouldAnimate
                          ? {
                              opacity: 0,
                              animation: `fadeIn 0.5s ease-in forwards`,
                              animationDelay: `${reasoningPhraseCount * 0.2}s`,
                              fontWeight: 500,
                            }
                          : { fontWeight: 500 };
                        return (
                          <div
                            className={`flex items-center gap-2 ${
                              step.reasoning != '<p></p>' ? 'mt-3' : ''
                            } px-3 py-1.5 bg-gray-100 rounded-lg text-text text-sm w-fit shadow-sm ${
                              step.done ? 'text-success' : ''
                            }`}
                            style={style}
                          >
                            <span className="mx-1 text-text">{step.step_name}</span>
                            <ArrowUpRight className="w-4 h-4 text-text ml-1" />
                          </div>
                        );
                      })()}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

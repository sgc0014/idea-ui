import { ChatInput } from '@/components/chat-input';
import { ChatMessages, Message } from '@/components/chat-messages';
import AgentsLayout from '@/components/layouts/agents-layout';
import AgentChatLayout from '@/components/layouts/chat-layout';
import ChatStepsSidebar from '@/components/ui/chat-steps-sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetAgent } from '@/hooks/data-fetching/useAgent';
import {
  useGetConversation,
  useGetSteps,
  useInitiateConversation,
  useSendMessage,
} from '@/hooks/data-fetching/useConversation';
import { cn } from '@/lib/utils';
import scrollStyles from '@/styles/components/ui/scrollbar.module.css';
import { useRouter } from 'next/router';
import { ReactElement, useEffect, useRef, useState } from 'react';

export default function AgentChatPage() {
  const router = useRouter();
  const { chat_id: sessionId, agent: agentId } = router.query;
  const [messages, setMessages] = useState<Array<Message>>([]);
  const [agentStepData, setAgentStepData] = useState({ name: '', output: '' });
  const [isNewChat, setIsNewChat] = useState(false);
  const [lastAskedMessageId, setLastAskedMessageId] = useState<string | null>(null);
  const prevChatIdRef = useRef<string | undefined>(undefined);
  const isInitialMount = useRef(true);

  const urlMessageRef = useRef<string>('');
  const [skipInitialFetch, setSkipInitialFetch] = useState(true);

  const { data: agentResponse, isLoading: isAgentsLoading } = useGetAgent(agentId as string);
  const agent = agentResponse?.data;

  const isPollingEnabled = !!agent?.config?.is_langgraph_agent;

  const { data: conversationData, isLoading: chatsLoading } = useGetConversation(
    agentId as string,
    sessionId as string,
    skipInitialFetch || !agent,
    isPollingEnabled
  );
  const {
    mutateAsync: sendMessage,
    isPending: isSending,
    cancelRequest,
  } = useSendMessage(agentId as string, sessionId as string);

  useEffect(() => {
    const message = router.query.message;

    if (!message) {
      setSkipInitialFetch(false);
    }

    if (typeof message === 'string' && message && messages.length === 0) {
      urlMessageRef.current = decodeURIComponent(message);

      handleSubmit(decodeURIComponent(message));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {}, [agentStepData]);

  // Reset when chat session changes
  useEffect(() => {
    setAgentStepData({ name: '', output: '' });

    if (isInitialMount.current) {
      isInitialMount.current = false;
      prevChatIdRef.current = router.query.chat_id as string;
      return;
    }

    // Only reset messages if we're not creating a new chat and the chat ID has actually changed
    if (!isNewChat && router.query.chat_id !== prevChatIdRef.current) {
      setSkipInitialFetch(false);
      setMessages([]);
    }
    prevChatIdRef.current = router.query.chat_id as string;
  }, [router.query.chat_id, isNewChat]);

  useEffect(() => {
    if (conversationData?.data?.conversations.conversation) {
      const formattedMessages = conversationData.data.conversations.conversation
        .map(conv => [
          {
            id: `${conv.conversation_datetime}-user`,
            content: conv.user_message,
            role: 'user' as const,
            image: conv.attachments?.[0], // Assuming single attachment for now
          },
          {
            id: `${conv.conversation_datetime}-assistant`,
            content: conv.agent_response.message,
            role: 'assistant' as const,
            steps: conv.agent_response.agent_steps,
          },
        ])
        .flat();
      setMessages(formattedMessages);
      setIsNewChat(false);
      setLastAskedMessageId(null);
    }
  }, [conversationData]);

  const {
    mutateAsync: initiateConversation,
    isPending: isInitiating,
    cancelRequest: cancelInitiateConversation,
  } = useInitiateConversation(agentId as string, sessionId as string);
  const [processId, setProcessId] = useState<string>('');
  const { data: stepsData } = useGetSteps(
    agentId as string,
    sessionId as string,
    processId,
    !processId
  );

  useEffect(() => {
    const steps = stepsData?.data.steps;
    if (steps?.length && processId) {
      const lastStep = steps[steps.length - 1];
      if (lastStep.done && lastStep.type === 'final_message') {
        const assistantResponse = {
          id: (Date.now() + 2).toString(),
          content: lastStep.step_output,
          role: 'assistant' as const,
          steps,
        };
        setMessages(prev => prev.map(msg => (msg.status === 'thinking' ? assistantResponse : msg)));
        setProcessId('');
        // Reset animation state after content is loaded and animation completes
        setTimeout(() => {
          setIsNewChat(false);
        }, 2000); // 2 seconds should be enough for the animation to complete
      } else {
        setMessages(prev => prev.map(msg => (msg.status === 'thinking' ? { ...msg, steps } : msg)));
      }
    }
  }, [stepsData, processId]);

  console.log('stepsData', stepsData, messages);

  const handleSubmit = async (message: string, image?: File) => {
    setIsNewChat(true);
    const newMessage = {
      id: Date.now().toString(),
      content: message,
      role: 'user' as const,
      image: image ? URL.createObjectURL(image) : undefined,
    };
    setMessages(prev => [...prev, newMessage]);
    setLastAskedMessageId(newMessage.id);

    const thinkingMessage = {
      id: (Date.now() + 1).toString(),
      content: '',
      role: 'assistant' as const,
      status: 'thinking' as const,
    };
    setMessages(prev => [...prev, thinkingMessage]);

    try {
      if (isPollingEnabled) {
        const response = await initiateConversation({
          user_message: message,
          attachments_ids: image ? ['temp_id'] : undefined,
        });

        if (response?.data) {
          setProcessId(response.data.process_id);
        }
      } else {
        const response = await sendMessage({
          user_message: message,
          attachments_ids: image ? ['temp_id'] : undefined, // You'll need to implement file upload
        });

        if (response?.data) {
          const assistantResponse = {
            id: (Date.now() + 2).toString(),
            content: response.data.message,
            role: 'assistant' as const,
            steps: response.data.agent_steps,
          };
          setMessages(prev =>
            prev.map(msg => (msg.status === 'thinking' ? assistantResponse : msg))
          );
          // Reset animation state after content is loaded and animation completes
          setTimeout(() => {
            setIsNewChat(false);
          }, 2000); // 2 seconds should be enough for the animation to complete
        }
      }
    } catch (error) {
      if ((error as any).name === 'AbortError') {
        console.log('The query has cancelled by user', error);

        setMessages(prev =>
          prev.map(msg =>
            msg.status === 'thinking'
              ? {
                  ...msg,
                  status: 'cancelled',
                  content: 'Message has cancelled',
                  originalMessage: message,
                }
              : msg
          )
        );
      } else {
        console.log('error', error);

        setMessages(prev =>
          prev.map(msg =>
            msg.status === 'thinking'
              ? {
                  ...msg,
                  status: 'error',
                  content: 'Failed to get response',
                  originalMessage: message,
                }
              : msg
          )
        );
      }
    } finally {
      const { message: _, ...restQuery } = router.query;
      console.log('_', _);
      router.replace(
        {
          pathname: router.pathname,
          query: restQuery,
        },
        undefined,
        { shallow: true }
      );
    }
  };

  const scrollToBottom = () => {
    const chatContainer = document.querySelector('.overflow-y-auto');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (chatsLoading || isAgentsLoading) {
    return (
      <div className="flex flex-col h-full overflow-hidden pb-6">
        <div className={cn('flex-1 overflow-y-auto mb-4', scrollStyles.scrollbarStyle)}>
          <div className="max-w-3xl mx-auto p-5 px-0">
            <div className="flex flex-col gap-7">
              {[1, 2, 3].map(index => (
                <div key={index} className="flex flex-col gap-4">
                  <div className="flex gap-4 items-start">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-24" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4 items-start">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-24" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="">
          <div className="max-w-3xl mx-auto">
            <ChatInput
              onSubmit={handleSubmit}
              cancelRequest={cancelRequest}
              isSending={isSending}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full gap-6">
      <div className="flex flex-col h-full w-full pb-6 overflow-hidden">
        <div className={cn('flex-1 overflow-y-auto mb-4', scrollStyles.scrollbarStyle)}>
          <div className="max-w-3xl mx-auto p-5 px-0">
            <div className="flex flex-col gap-7">
              {messages.length === 0 ? (
                <div className="flex flex-col gap-7 items-center justify-center h-full">
                  <div className="text-center space-y-4">
                    <h2 className="text-2xl font-semibold">Start a conversation</h2>
                    <p className="text-gray-500">Send a message to begin chatting with the agent</p>
                  </div>
                </div>
              ) : (
                <ChatMessages
                  messages={messages}
                  setAgentStepData={setAgentStepData}
                  onRegenerate={handleSubmit}
                  isPollingEnabled={isPollingEnabled}
                  isNewChat={isNewChat}
                  lastAskedMessageId={lastAskedMessageId}
                />
              )}
            </div>
          </div>
        </div>
        <div className="">
          <div className="max-w-3xl mx-auto">
            <ChatInput
              onSubmit={handleSubmit}
              cancelRequest={() => {
                if (isPollingEnabled) {
                  cancelInitiateConversation();
                  if (processId) {
                    setProcessId('');
                    setMessages(prev =>
                      prev.map(msg =>
                        msg.status === 'thinking'
                          ? {
                              ...msg,
                              status: 'cancelled',
                              content: 'Message has cancelled',
                              steps: [],
                            }
                          : msg
                      )
                    );
                  }
                } else {
                  cancelRequest();
                }
              }}
              isSending={isSending || isInitiating || !!processId}
              isDisabled={!!processId}
            />
          </div>
        </div>
      </div>
      {agentStepData.output && (
        <ChatStepsSidebar agentStepData={agentStepData} setAgentStepData={setAgentStepData} />
      )}
    </div>
  );
}

AgentChatPage.getLayout = function getLayout(page: ReactElement) {
  return (
    <AgentsLayout>
      <AgentChatLayout>{page}</AgentChatLayout>
    </AgentsLayout>
  );
};

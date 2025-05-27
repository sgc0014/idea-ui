import AgentDescription from '@/components/agent/agent-description';
import { ChatInput } from '@/components/chat-input';
import { ChatMessages, Message } from '@/components/chat-messages';
import AgentsLayout from '@/components/layouts/agents-layout';
import AgentChatLayout from '@/components/layouts/chat-layout';
import { useGetAgent } from '@/hooks/data-fetching/useAgent';
import { useCreateSession } from '@/hooks/data-fetching/useSession';
import { generateSessionNameFromMessage } from '@/lib/session-utils';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/router';
import { ReactElement, useState } from 'react';

export default function AgentChatHomePage() {
  const router = useRouter();
  const [defaultMessage, setDefaultMessage] = useState('');

  const { data: agentResponse, isLoading } = useGetAgent(router.query.agent as string);

  const agent = agentResponse?.data;

  const {
    mutateAsync: createSession,
    isPending: isCreatingSession,
    cancelRequest: cancelSessionCreation,
  } = useCreateSession(agent?.id || '');

  const [messages, setMessages] = useState<Array<Message>>([]);

  const handleSubmit = async (message: string, image?: File) => {
    const newMessage = {
      id: Date.now().toString(),
      content: message,
      role: 'user' as const,
      image: image ? URL.createObjectURL(image) : undefined,
    };
    setMessages(prev => [...prev, newMessage]);

    const thinkingMessage = {
      id: (Date.now() + 1).toString(),
      content: '',
      role: 'assistant' as const,
      status: 'thinking' as const,
    };
    setMessages(prev => [...prev, thinkingMessage]);

    if (agent?.id) {
      const newSessionName = generateSessionNameFromMessage(message);

      try {
        await createSession(
          { session_name: newSessionName },
          {
            onSuccess: response => {
              router.push(
                `/dashboard/agents/${agent.id}/chat/${
                  response.data.id
                }?message=${encodeURIComponent(message)}`
              );
            },
          }
        );
      } catch (error) {
        if ((error as any).name === 'AbortError') {
          console.log('The session creation has been cancelled by user inside submit', error);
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
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-full w-full pb-6">
        <div className="flex-1 p-4 flex items-center">
          <div className="max-w-3xl mx-auto w-full">
            <div className="p-5 px-0 flex flex-col gap-7">
              <AgentDescription isLoading={true} setDefaultMessage={setDefaultMessage} />
            </div>
          </div>
        </div>
        <ChatInput
          defaultMessage={defaultMessage}
          onSubmit={handleSubmit}
          isSending={isCreatingSession}
          cancelRequest={cancelSessionCreation}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full pb-6">
      <div className={cn('flex-1 p-4 flex', messages.length === 0 ? 'items-center' : 'pt-0')}>
        <div className="max-w-3xl mx-auto w-full">
          <div className="p-5 px-0 flex flex-col gap-7">
            {messages.length === 0 ? (
              <AgentDescription agent={agent} setDefaultMessage={setDefaultMessage} />
            ) : (
              <div className="flex flex-col gap-7">
                <ChatMessages messages={messages} />
              </div>
            )}
          </div>
        </div>
      </div>

      <ChatInput
        defaultMessage={defaultMessage}
        onSubmit={handleSubmit}
        isSending={isCreatingSession}
        cancelRequest={cancelSessionCreation}
      />
    </div>
  );
}

AgentChatHomePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <AgentsLayout>
      <AgentChatLayout>{page}</AgentChatLayout>
    </AgentsLayout>
  );
};

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Search, X } from 'lucide-react';
import styles from '../../styles/components/chat-content.module.css';
import Image from 'next/image';

interface ChatStepsSidebarProps {
  agentStepData: {
    name: string;
    output: string;
  };
  setAgentStepData: ({ name, output }: { name: string; output: string }) => void;
}

// Helper to extract Tavily Tool Output JSON from HTML
function extractTavilyResults(html: string) {
  const match = html.match(/<h2>Tool Output<\/h2>\s*<p>([\s\S]*?)<\/p>/);
  if (!match) return null;
  try {
    const jsonStr = match[1].replace(/<br\s*\/>/g, '\n');
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

const ChatStepsSidebar = ({ agentStepData, setAgentStepData }: ChatStepsSidebarProps) => {
  return (
    <div className="border-l border-gray-300 text-text w-[400px] flex flex-col">
      <div className="flex justify-between ml-2 p-2 border-b">
        <strong className="break-words overflow-hidden">{agentStepData?.name}</strong>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => setAgentStepData({ name: '', output: '' })}
          className="h-2 w-2 p-2 opacity-70 hover:opacity-100 rounded-sm hover:bg-transparent mt-1 focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <X />
        </Button>
      </div>
      <div className="overflow-y-auto p-2">
        {agentStepData?.name?.includes('tavily_search') ? (
          (() => {
            const resultsObj = extractTavilyResults(agentStepData.output);
            if (!resultsObj || !Array.isArray(resultsObj.results))
              return <div>Invalid or no results.</div>;
            return (
              <div>
                <div className="flex items-center gap-2 mb-2 py-2 pl-4">
                  <Search className="h-4 w-4" />
                  <div className="text-xs text-gray-500">Search results</div>
                </div>
                <ul className="space-y-4">
                  {resultsObj.results.map((item: any, idx: number) => (
                    <li key={idx} className="pl-4">
                      <div className="flex gap-3">
                        {(item.image || item.icon) && (
                          <div className="relative h-12 w-12 flex-shrink-0">
                            <Image
                              src={item.image || item.icon}
                              alt={item.title}
                              fill
                              className="object-cover rounded-md"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-primary underline"
                          >
                            {item.title}
                          </a>
                          <div className="text-sm text-gray-700 mt-1">{item.content}</div>
                          <div className="text-xs text-gray-400 mt-1">{item.url}</div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })()
        ) : (
          <div
            className={cn(styles.chatContent)}
            dangerouslySetInnerHTML={{ __html: agentStepData?.output || '' }}
          />
        )}
      </div>
    </div>
  );
};

export default ChatStepsSidebar;

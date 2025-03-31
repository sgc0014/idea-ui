import { Breadcrumbs } from "@/components/breadcrumbs";
import { TextInput } from "@/components/knowledge-base/inputs/text-input";
import { BasicInfo } from "@/components/knowledge-base/page/BasicInfo";
import { FileUploadSection } from "@/components/knowledge-base/page/FileUploadSection";
import { ResourceInputOptions } from "@/components/knowledge-base/page/ResourceInputOptions";
import { ResourcesTable } from "@/components/knowledge-base/resources-table/resources-table";
import AgentsLayout from "@/components/layouts/agents-layout";
import { Button } from "@/components/ui/button";
import { useGetKnowledgeBase, useFileProcessingStatus } from "@/hooks/data-fetching/useKnowledgebase";
import { toast } from "@/hooks/use-toast";
import { X } from "lucide-react";
import { useRouter } from "next/router";
import { ReactElement, useState } from "react";

export default function KnowledgeBasePage() {
  const router = useRouter();
  const [processingFileIds, setProcessingFileIds] = useState<string[]>([]);

  // const [showLinkInput, setShowLinkInput] = useState(false);
  // const [showYoutubeInput, setShowYoutubeInput] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  // const [showDriveInput, setShowDriveInput] = useState(false);
  const [name, setName] = useState("");

  const isCreateKnowledgebase = router.query.knowledge_base === "new";

  const { data: knowledgebaseData, isLoading, refetch } = useGetKnowledgeBase(router.query.knowledge_base as string);

  const knowledgebase = knowledgebaseData?.data;

  // Handle file processing status for each file
  useFileProcessingStatus(router.query.knowledge_base as string, processingFileIds, {
    onSuccess: async (fileId) => {
      toast({
        title: "File processed successfully",
      });
      setProcessingFileIds(prev => prev.filter(id => id !== fileId));
      await refetch();
    },
    onError: (fileId) => {
      toast({
        title: "File processing failed",
        variant: "destructive",
      });
      setProcessingFileIds(prev => prev.filter(id => id !== fileId));
    },
  });

  return (
    <div className="flex-1 h-screen overflow-hidden">
      <div className="w-full">
        <header className="px-6 py-2 border-b border-b-sidebar-border bg-background-first flex justify-between w-full z-30">
          <Breadcrumbs
            routes={[
              {
                name: "Knowledge Base",
                href: "/dashboard/knowledge-base"
              },
              {
                name: name || "New Knowledge Base",
                href: "/dashboard/knowledge-base/new",
                isLoading
              }
            ]}
          />

          <div className="flex justify-end gap-4">
            <Button
              variant="outline"
              onClick={() => {
                router.push("/dashboard/knowledge-base");
              }}
            >
              <X className="!w-4 !h-4" />
              Close
            </Button>
          </div>
        </header>
      </div>
      <div className="p-6 space-y-6 max-h-[calc(100%-58px)] overflow-y-auto">
        <div className="space-y-6 w-full">
          <BasicInfo name={name} onNameChange={setName} />

          <FileUploadSection 
            onFileProcessing={(fileId) => setProcessingFileIds(prev => [...prev, fileId])} 
          />

          <ResourceInputOptions
            disabled={isCreateKnowledgebase}
            // onDriveClick={() => setShowDriveInput(true)}
            // onYoutubeClick={() => setShowYoutubeInput(true)}
            // onLinkClick={() => setShowLinkInput(true)}
            onTextClick={() => setShowTextInput(true)}
          />

          <div className="!mt-10">
            <ResourcesTable 
              data={knowledgebase?.files || []} 
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* <LinkInput open={showLinkInput} onClose={() => setShowLinkInput(false)} variant="link" />
        <LinkInput open={showYoutubeInput} onClose={() => setShowYoutubeInput(false)} variant="youtube" />
        
        <DriveInput open={showDriveInput} onClose={() => setShowDriveInput(false)} /> */}

        <TextInput open={showTextInput} onClose={() => setShowTextInput(false)} />
      </div>
    </div>
  );
}

KnowledgeBasePage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};

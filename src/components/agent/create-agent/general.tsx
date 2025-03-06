import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { TextareaWithGenerate } from "@/components/ui/textarea-with-generate";
import { Small } from "@/components/ui/typography";
import { useAgent } from "@/contexts/agent-context";
import { useGenerateAgentInstruction, useGetLLMs } from "@/hooks/data-fetching/useAgentMeta";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Pencil, Upload } from "lucide-react";
import { useRef, useState } from "react";
import AgentSvg from "../../../../public/images/agentSvg";

const GeneralAgentForm = () => {
  const { agentState, handleInputChange, isAgentsFetching, setAgentState } = useAgent();
  const {
    mutateAsync: generateInstruction,
    isPending: isGeneratingInstruction,
    cancelRequest: cancelGenerateInstruction
  } = useGenerateAgentInstruction();
  const { data: llmsData, isLoading: llmsLoading } = useGetLLMs();
  const llms = llmsData?.data.llms;

  const handleGenerateInstruction = async () => {
    if (!agentState?.agent_name || !agentState?.agent_description) {
      toast({
        title: "Enter both name and description to generate instruction",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await generateInstruction({
        agent_name: agentState?.agent_name,
        agent_description: agentState?.agent_description,
        draft_instruction: agentState?.agent_instruction || ""
      });
      if (response?.data.generated_instruction) {
        handleInputChange("agent_instruction", response?.data.generated_instruction);
      }
      if (response?.data.draft_instruction) {
        handleInputChange("draft_instruction", response?.data.draft_instruction);
      }
    } catch (error) {
      if ((error as any)?.name === "AbortError") {
        console.log("Instruction generation cancelled");
      } else {
        toast({
          title: "Failed to generate instruction. Try again",
          variant: "destructive"
        });
        console.log("Failed to generate instruction:", error);
      }
    }
  };

  console.log("agentState", agentState);

  if (isAgentsFetching || llmsLoading) {
    return <GeneralFormSkeleton />;
  }

  return (
    <>
      <Small className="text-gray-400 mt-4">Provide your AI Agent with basic instructions.</Small>

      <div className="space-y-4 mt-6">
        <div className="space-y-2">
          <Label>Avatar</Label>
          <AvatarUpload />
        </div>

        <div className="space-y-2">
          <Label>Name</Label>
          <Input
            className="bg-background-second"
            placeholder="New Agent"
            value={agentState?.agent_name}
            disabled={agentState.is_ideaboxai_template_agent}
            onChange={(e) => handleInputChange("agent_name", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Language Model</Label>
          <Select
            value={agentState?.llm_id || ""}
            onValueChange={(value) => handleInputChange("llm_id", value)}
            disabled={agentState.is_ideaboxai_template_agent}
          >
            <SelectTrigger className={cn(!agentState?.llm_id && "text-gray-400")}>
              <SelectValue placeholder="Select a language model" />
            </SelectTrigger>
            <SelectContent className="bg-background-second">
              {llms?.map((llm) => (
                <SelectItem key={llm.id} value={llm.id}>
                  {llm.display_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Agent Description</Label>
          <Textarea
            placeholder="Describe the purpose and capabilities of your agent..."
            className="min-h-[100px]"
            value={agentState?.agent_description}
            onChange={(e) => handleInputChange("agent_description", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm">Agent Instruction</Label>
          <TextareaWithGenerate
            placeholder="Guide your agent..."
            className="min-h-[100px]"
            value={agentState?.agent_instruction}
            onChange={(e) => {
              handleInputChange("agent_instruction", e.target.value);
              handleInputChange("draft_instruction", "");
              // setAgentState({
              //   ...agentState,
              //   draft_instruction: ""
              // });
            }}
            onGenerateClick={handleGenerateInstruction}
            onCancelClick={cancelGenerateInstruction}
            isGenerating={isGeneratingInstruction}
            previousValue={agentState.draft_instruction}
            handleUndo={() => {
              setAgentState({
                ...agentState,
                agent_instruction: agentState.draft_instruction,
                draft_instruction: agentState.agent_instruction
              });
            }}
          />
        </div>
      </div>
    </>
  );
};

export default GeneralAgentForm;

function AvatarUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [open, setOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { agentState, setAgentState } = useAgent();

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("File size must be less than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64String = (e.target?.result as string)?.split(",")[1] || "";

      setAgentState({
        ...agentState,
        agent_profile_pic: base64String,
        agent_profile_pic_extension: `.${file.type.split("/")[1].replace("+xml", "")}`,
        agent_profile_pic_type: file.type
      });
      setOpen(false); // Close popover after successful upload
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild disabled={agentState.is_ideaboxai_template_agent}>
        <div className="group relative w-16 h-16 rounded-full border flex items-center justify-center bg-background-second cursor-pointer hover:bg-gray-300 transition-colors">
          {agentState.agent_profile_pic ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`data:${agentState.agent_profile_pic_type || "image/png"};base64,${agentState.agent_profile_pic}`}
              alt="Agent avatar"
              // className="w-10"
            />
          ) : agentState.agent_icon_uri ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={agentState.agent_icon_uri} alt="Agent avatar" />
          ) : (
            <AgentSvg />
          )}

          <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
            <Pencil className="w-5 h-5 text-white" />
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent side="right" align="start" sideOffset={12} className="w-80">
        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <h4 className="font-medium">Upload</h4>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />
            <div
              className={`border-2 border-dashed rounded-lg p-4 transition-colors cursor-pointer ${
                isDragging ? "bg-gray-100 border-primary" : "hover:bg-gray-50"
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={handleBrowseClick}
            >
              <div className="flex flex-col items-center gap-2 text-center">
                <Upload className="w-6 h-6" />
                <div>
                  <p>
                    Drop files here or <span className="text-primary">browse files</span>
                  </p>
                  <p className="text-sm text-gray-500">Image file only. Max 2 MB</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function GeneralFormSkeleton() {
  return (
    <>
      <Small className="text-gray-400 mt-4">Provide your AI Agent with basic instructions.</Small>
      <div className="space-y-4 mt-6">
        <div className="space-y-2">
          <Label>Avatar</Label>
          <Skeleton className="w-16 h-16 rounded-full" />
        </div>

        <div className="space-y-2">
          <Label>Name</Label>
          <Skeleton className="h-10 w-full" />
        </div>

        <div className="space-y-2">
          <Label className="text-sm">Language Model</Label>
          <Skeleton className="h-10 w-full" />
        </div>

        <div className="space-y-2">
          <Label>Agent Description</Label>
          <Skeleton className="h-[100px] w-full" />
        </div>

        <div className="space-y-2">
          <Label className="text-sm">Agent Instruction</Label>
          <Skeleton className="h-[100px] w-full" />
        </div>
      </div>
    </>
  );
}

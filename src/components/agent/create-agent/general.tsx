import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Small } from "@/components/ui/typography";
import { Agent } from "@/hooks/data-fetching/useAgent";
import { Pencil, Upload } from "lucide-react";
import { useRef, useState } from "react";
import AgentSvg from "../../../../public/images/agentSvg";

const GeneralAgentForm = ({ agent, handleInputChange }: { agent?: Partial<Agent>; handleInputChange: (field: string, value: string) => void }) => {
  return (
    <>
      <Small className="text-gray-400 mt-4">Provide your AI Agent with basic instructions.</Small>

      <div className="space-y-4 mt-6">
        <div className="space-y-2">
          <label className="text-sm">Avatar</label>
          <AvatarUpload />
        </div>

        <div className="space-y-2">
          <label className="text-sm">Name</label>
          <Input
            className="bg-white dark:bg-background"
            placeholder="New Agent"
            value={agent?.name}
            onChange={(e) => handleInputChange("name", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm">Language Model</label>
          <Select defaultValue={agent?.language_model || ""} onValueChange={(value) => handleInputChange("languageModel", value)}>
            <SelectTrigger className="bg-white dark:bg-background">
              <SelectValue placeholder="Select a language model" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-background">
              <SelectItem className="bg-white dark:bg-background" value="gpt4">
                GPT-4
              </SelectItem>
              <SelectItem className="bg-white dark:bg-background" value="gpt35">
                GPT-3.5
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm">Agent Description</label>
          <Textarea
            placeholder="Describe the purpose and capabilities of your agent..."
            className="min-h-[100px] bg-white dark:bg-background"
            value={agent?.description}
            onChange={(e) => handleInputChange("description", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm">Agent Instruction</label>
          <Textarea
            placeholder="Guide your agent..."
            className="min-h-[100px] bg-white dark:bg-background"
            value={agent?.instruction}
            onChange={(e) => handleInputChange("instruction", e.target.value)}
          />
        </div>
      </div>
    </>
  );
};

function AvatarUpload() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [open, setOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      setSelectedImage(e.target?.result as string);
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
      <PopoverTrigger asChild>
        <div className="group relative w-16 h-16 rounded-full border flex items-center justify-center bg-gray-200 cursor-pointer hover:bg-gray-300 transition-colors">
          {selectedImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={selectedImage} alt="Agent avatar" className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <AgentSvg className="w-10 h-10" />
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

export default GeneralAgentForm;

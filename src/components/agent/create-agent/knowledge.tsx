import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import SearchComponent from "@/components/ui/search-component";
import { ExtraSmall, Small } from "@/components/ui/typography";
import { ChevronRight, FileText, Folder, Upload as UploadIcon, X } from "lucide-react";
import React, { useState } from "react";
import scrollStyles from "@/styles/components/ui/scrollbar.module.css";
import { cn } from "@/lib/utils";

const INVOICES = [
  { id: "q4-2024", name: "Invoices 2024 - Q4", type: "folder" },
  { id: "2024", name: "Invoices 2024", type: "folder" },
  { id: "2023", name: "Invoices 2023", type: "folder" },
  { id: "2021", name: "Invoices 2021", type: "folder" },
  { id: "2020", name: "Invoices 2020", type: "folder" },
  { id: "2019", name: "Invoices 2019", type: "folder" },
  { id: "example1", name: "Invoice Example", type: "file" },
  { id: "example2", name: "Invoice Example", type: "file" },
  { id: "example3", name: "Invoice Example", type: "file" },
  { id: "example4", name: "Invoice Example", type: "file" },
  { id: "example5", name: "Invoice Example", type: "file" },
  { id: "example6", name: "Invoice Example", type: "file" },
  { id: "example7", name: "Invoice Example", type: "file" }
];

interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  preview: string;
}

const KnowledgeBaseForm = () => {
  // const { agentState } = useAgent();
  const [searchValue, setSearchValue] = useState("");

  const filteredInvoices = INVOICES.filter((invoice) => invoice.name.toLowerCase().includes(searchValue.toLowerCase()));

  // if (!agentState?.is_knowledge_base_enabled) {
  //   return (
  //     <div className="flex flex-col items-center justify-center h-full py-8">
  //       <Small className="text-gray-400">Knowledge base is not enabled for this agent.</Small>
  //     </div>
  //   );
  // }

  return (
    <>
      <Small className="text-gray-400 mt-4">Train your AI Agent with dynamic knowledge.</Small>

      <div className="space-y-4 mt-6">
        <div className="relative">
          <Label>Sources</Label>
          <SearchComponent
            className="mt-2"
            inputClassName="bg-background-second"
            placeholder="Search for Sources"
            value={searchValue}
            onChange={setSearchValue}
          />
        </div>

        <div className={cn("overflow-y-auto max-h-[300px] flex-1 space-y-1", scrollStyles.scrollbarStyle)}>
          {filteredInvoices.map((invoice) => (
            <Button variant="ghost" key={invoice.id} className="w-full flex justify-between px-4 py-2 hover:bg-gray-100">
              <div className="flex items-center gap-2">
                {invoice.type === "folder" ? (
                  <Folder className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <FileText className="h-4 w-4 text-muted-foreground" />
                )}
                <span>{invoice.name}</span>
              </div>
              {invoice.type === "folder" && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
            </Button>
          ))}
        </div>

        <Upload />
      </div>
    </>
  );
};

function Upload() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      handleFiles(files);
    }
  };

  const handleFiles = (files: File[]) => {
    const newFiles = files.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: file.type,
      size: file.size,
      preview: URL.createObjectURL(file)
    }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-lg p-4 text-center ${isDragging ? "border-primary bg-primary/5" : "border-gray-300"}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center gap-2">
          <UploadIcon className="h-8 w-8 text-gray-400" />
          <div className="text-sm text-gray-600">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </div>
          <ExtraSmall className="text-gray-400">PDF, DOC, TXT up to 10MB</ExtraSmall>
        </div>
        <input type="file" className="hidden" onChange={handleFileInput} multiple />
      </div>

      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          {uploadedFiles.map((file) => (
            <div key={file.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span className="text-sm">{file.name}</span>
              </div>
              <button onClick={() => removeFile(file.id)}>
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default KnowledgeBaseForm;

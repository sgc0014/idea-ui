import { Input } from "@/components/ui/input";
import { ExtraSmall, Small } from "@/components/ui/typography";
import { ChevronRight, FileText, Folder, Search, Upload as UploadIcon, X } from "lucide-react";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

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

// interface KnowledgeBaseFormProps {
//   onSourceSelect?: (source: string) => void;
// }

const KnowledgeBaseForm = () => {
  const [searchValue, setSearchValue] = useState("");

  const filteredInvoices = INVOICES.filter((invoice) => invoice.name.toLowerCase().includes(searchValue.toLowerCase()));

  return (
    <>
      <Small className="text-gray-400 mt-4">Train your AI Agent with dynamic knowledge.</Small>

      <div className="space-y-4 mt-6">
        <div className="relative">
          <Label>Sources</Label>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-500" />
            <Input
              type="search"
              placeholder="Search for Sources"
              className="pl-11 rounded-full bg-background-second placeholder:text-sm"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-y-auto max-h-[300px] flex-1 space-y-1">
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

  const validateFileType = (file: File) => {
    const validTypes = ["text/csv", "application/pdf", "image/png"];
    return validTypes.includes(file.type);
  };

  const createFilePreview = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      } else {
        resolve("");
      }
    });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;

    for (const file of Array.from(files)) {
      if (validateFileType(file)) {
        const preview = await createFilePreview(file);
        const newFile: UploadedFile = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type,
          size: file.size,
          preview
        };
        setUploadedFiles((prev) => [...prev, newFile]);
      } else {
        console.error("Invalid file type:", file.name);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };
  return (
    <div className="space-y-3 h-fit">
      <Small className="font-medium">Add Source</Small>

      <div
        className={`border-2 border-dashed rounded-lg py-4 px-6 text-center text-text transition-colors cursor-pointer bg-background-second  ${
          isDragging ? "border-primary bg-gray-200" : ""
        }`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById("file-upload")?.click()}
      >
        <input type="file" id="file-upload" className="hidden" multiple accept=".csv,.pdf,.png" onChange={handleFileInput} />
        <div className="mx-auto rounded-lg flex items-center justify-center">
          <UploadIcon className="w-5 h-5" />
        </div>
        <div className="space-y-4 mt-2">
          <Small>Drop files here or browse files</Small>
          <ExtraSmall className="text-gray-500">Supported file format: CSV, PDF, PNG</ExtraSmall>
        </div>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Uploaded Files</h4>
          <div className="space-y-2">
            {uploadedFiles.map((file) => (
              <div key={file.id} className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{file.name}</span>
                  </div>
                  <button onClick={() => removeFile(file.id)} className="text-muted-foreground hover:text-foreground">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {file.preview && file.type.startsWith("image/") && (
                  <div className="relative aspect-video mb-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={file.preview} alt={file.name} className="rounded border object-cover w-full h-full" />
                  </div>
                )}
                <div className="text-xs text-muted-foreground">{formatFileSize(file.size)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default KnowledgeBaseForm;

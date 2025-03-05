import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { ArrowUp, Mic, Paperclip, Square, X } from "lucide-react";
import Image from "next/image";
import { FormEvent, useEffect, useRef, useState } from "react";

interface ChatInputProps {
  onSubmit: (message: string, image?: File) => void;
  cancelRequest: () => void;
  defaultMessage?: string;
  isSending?: boolean;
}

export function ChatInput({ onSubmit, cancelRequest, defaultMessage, isSending }: ChatInputProps) {
  const [inputText, setInputText] = useState(defaultMessage || "");

  useEffect(() => {
    if (defaultMessage) {
      setInputText(defaultMessage);
    }
  }, [defaultMessage]);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSpeechSupported(true);
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "en-US"; // Set desired language

      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join("");
        setInputText(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        setRecognitionError(event.error);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      setIsSpeechSupported(false);
    }

    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setRecognitionError(null);
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  return (
    <div className="rounded-xl border bg-gray-50 border-gray-300 p-3 space-y-4 max-w-3xl w-full mx-auto ">
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (isSending) {
            return;
          }

          if (inputText.trim() || selectedImage) {
            onSubmit(inputText, selectedImage || undefined);
            setInputText("");
            setSelectedImage(null);
            setImagePreview(null);
          }
        }}
        className="flex flex-col gap-2"
      >
        <div className="space-y-2">
          {imagePreview && (
            <div className="relative inline-block">
              <Image src={imagePreview} alt="Preview" className="h-20 w-20 object-cover rounded-lg" width={20} height={20} />
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-white dark:bg-[#0d0d0d]"
                onClick={() => {
                  setSelectedImage(null);
                  setImagePreview(null);
                }}
              >
                <X size={12} />
              </Button>
            </div>
          )}
          <Textarea
            placeholder="Ask anything..."
            className="w-full bg-gray-50 sm:text-base resize-none min-h-[24px] max-h-[100px] border-none focus-visible:ring-0 focus-visible:ring-offset-0"
            value={inputText}
            onChange={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = e.target.scrollHeight + "px";
              setInputText(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!isSending && (inputText.trim() || selectedImage)) {
                  onSubmit(inputText, selectedImage || undefined);
                  setInputText("");
                  setSelectedImage(null);
                  setImagePreview(null);
                }
              }
            }}
            rows={1}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setSelectedImage(file);
                const reader = new FileReader();
                reader.onloadend = () => {
                  setImagePreview(reader.result as string);
                };
                reader.readAsDataURL(file);
              }
            }}
          />
          <Tooltip message={<p>Attach file</p>}>
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="rounded-full h-8 w-8 bg-background-second [&_svg]:size-[20px]"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip />
            </Button>
          </Tooltip>

          <div className="flex-1" />

          <div className="flex items-center gap-4">
            <Tooltip
              message={
                recognitionError ? (
                  <p className="text-error">{recognitionError}</p>
                ) : !isSpeechSupported ? (
                  <p>Speech recognition not supported</p>
                ) : (
                  <p>Audio</p>
                )
              }
            >
              <Button
                type="button"
                size="icon"
                variant="outline"
                className={cn(
                  "rounded-full h-8 w-8 bg-background-second [&_svg]:size-[20px]",
                  isListening && "border-error text-error",
                  !isSpeechSupported && "opacity-50 cursor-not-allowed"
                )}
                onClick={toggleListening}
                disabled={!isSpeechSupported}
              >
                <Mic />
              </Button>
            </Tooltip>
            {isSending ? (
              <Tooltip message={<p>Stop</p>}>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  className="rounded-full bg-background-second h-8 w-8 flex items-center justify-center hover:text-error [&_svg]:size-[20px]"
                  onClick={cancelRequest}
                >
                  <Square />
                </Button>
              </Tooltip>
            ) : (
              <Tooltip message={<p>Send</p>}>
                <Button
                  size="icon"
                  type="submit"
                  disabled={!inputText.trim() || isSending}
                  variant="default"
                  className="rounded-full h-8 w-8 flex items-center justify-center [&_svg]:size-[20px]"
                >
                  <ArrowUp className="text-background-second"/>
                </Button>
              </Tooltip>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

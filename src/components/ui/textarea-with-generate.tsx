import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import * as React from "react";
import GenerateStarsSvg from "../../../public/images/generateStarsSvg";
import { Button } from "./button";

export interface TextareaWithGenerateProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  onGenerateClick?: () => void;
  onCancelClick?: () => void;
  isGenerating?: boolean;
}

const TextareaWithGenerate = React.forwardRef<HTMLTextAreaElement, TextareaWithGenerateProps>(
  ({ className, onGenerateClick, onCancelClick, isGenerating, ...props }, ref) => {
    return (
      <div className="relative">
        <textarea
          className={cn(
            "flex min-h-[80px] w-full rounded-md border border-gray-300 bg-background-second px-3 py-2 text-text " +
              "ring-offset-background placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2" +
              " focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-sm md:text-sm",
            className
          )}
          ref={ref}
          {...props}
        />
        <div className="absolute bottom-2 right-2">
          {isGenerating ? (
            <Button
              variant="secondary"
              className="hover:bg-accent hover:text-accent-foreground"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onCancelClick?.();
              }}
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              Cancel
            </Button>
          ) : (
            <Button
              size="icon"
              variant="outline"
              className="h-8 w-8 hover:bg-accent hover:text-accent-foreground rounded-full bg-white dark:bg-background"
              onClick={onGenerateClick}
            >
              <GenerateStarsSvg className="h-6 w-6" />
            </Button>
          )}
        </div>
      </div>
    );
  }
);

TextareaWithGenerate.displayName = "TextareaWithGenerate";

export { TextareaWithGenerate };

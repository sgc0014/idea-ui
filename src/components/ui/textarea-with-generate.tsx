import * as React from "react";
import GenerateStarsSvg from "../../../public/images/generateStarsSvg";
import { Button } from "./button";
import { Textarea } from "@/components/ui/textarea";
import Loader from "../../../src/components/ui/loader";

export interface TextareaWithGenerateProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  onGenerateClick?: () => void;
  onCancelClick?: () => void;
  isGenerating?: boolean;
}

const TextareaWithGenerate = React.forwardRef<HTMLTextAreaElement, TextareaWithGenerateProps>(
  ({ className, onGenerateClick, onCancelClick, isGenerating, ...props }) => {
    return (
      <div className="relative">
        <Textarea {...props} className={className} />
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
              <Loader size={16} />
              Cancel
            </Button>
          ) : (
            <Button
              size="icon"
              variant="icon_rounded"
              onClick={onGenerateClick}
            >
              <GenerateStarsSvg />
            </Button>
          )}
        </div>
      </div>
    );
  }
);

TextareaWithGenerate.displayName = "TextareaWithGenerate";

export { TextareaWithGenerate };

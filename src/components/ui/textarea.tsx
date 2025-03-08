import * as React from "react";

import { cn } from "@/lib/utils";
import scrollStyles from "../../styles/components/ui/scrollbar.module.css";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[80px] w-full rounded-md border border-gray-300 bg-background-second px-3 py-2 text-text " +
        "placeholder:text-gray-400 focus-visible:outline-none focus-visible:border focus-visible:border-primary " +
        "disabled:cursor-not-allowed disabled:opacity-50 text-sm md:text-sm",
        scrollStyles.scrollbarStyle,
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };

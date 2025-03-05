import React from 'react';
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchComponentProps {
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  iconClassName?: string;
  value: string;
  onChange: (value: string) => void;
}

const SearchComponent = ({className, inputClassName, iconClassName, placeholder, onChange, value}: SearchComponentProps) => {
  return (
    <div className={cn("relative", className)}>
      <Search className={cn("absolute left-3 top-1/2 -translate-y-1/2 h-6 w-6 text-text", iconClassName)} />
      <Input
        type="search"
        placeholder={placeholder}
        className={cn("pl-11 rounded-full bg-transparent placeholder:text-sm hover:border-primary-lighter", inputClassName)}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
};

export default SearchComponent;
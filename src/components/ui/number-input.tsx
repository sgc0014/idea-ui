import { Input } from "@/components/ui/input";

interface NumberInputProps {
  placeholder?: string;
  className?: string;
  required?: boolean;
  value?: number;
  onChange?: (value: number) => void;
}

const NumberInput = ({ placeholder, className, required, value = 0, onChange }: NumberInputProps) => {
  const handleValueChange = (newValue: number) => {
    if (typeof newValue === "number" && !isNaN(newValue)) {
      onChange?.(newValue);
    }
  };

  return (
    <div className="relative flex items-center">
      <div className="relative w-full flex items-center focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 focus-within:border-none rounded-md">
        <button
          type="button"
          className="absolute left-0 px-2 h-10 rounded-l-md z-10"
          onClick={(e) => {
            const input = e.currentTarget.nextElementSibling as HTMLInputElement;
            if (input) {
              const currentValue = parseFloat(input.value) || 0;
              input.value = (currentValue - 1).toString();
              input.dispatchEvent(new Event("change", { bubbles: true }));
            }
          }}
        >
          <span className="sr-only">Decrease</span>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M4 10a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H4.75A.75.75 0 014 10z" clipRule="evenodd" />
          </svg>
        </button>
        <Input
          type="number"
          placeholder={placeholder || "0"}
          className={`bg-transparent pl-10 pr-10 text-center focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-none focus-within:border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
            className || ""
          }`}
          required={required}
          value={value}
          onChange={(e) => handleValueChange(parseFloat(e.target.value) || 0)}
        />
        <button
          type="button"
          className="absolute right-0 px-2 h-10 rounded-r-md z-10"
          onClick={(e) => {
            const input = e.currentTarget.previousElementSibling as HTMLInputElement;
            if (input) {
              const currentValue = parseFloat(input.value) || 0;
              input.value = (currentValue + 1).toString();
              input.dispatchEvent(new Event("change", { bubbles: true }));
            }
          }}
        >
          <span className="sr-only">Increase</span>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path
              fillRule="evenodd"
              d="M10 4a.75.75 0 01.75.75v4.5h4.5a.75.75 0 010 1.5h-4.5v4.5a.75.75 0 01-1.5 0v-4.5h-4.5a.75.75 0 010-1.5h4.5v-4.5A.75.75 0 0110 4z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default NumberInput;

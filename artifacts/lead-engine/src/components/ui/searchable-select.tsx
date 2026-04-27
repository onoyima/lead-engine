import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface SearchableSelectProps {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Select option...",
  emptyMessage = "No option found.",
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          {value
            ? options.find((opt) => opt.value === value)?.label || value
            : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              const searchInput = document.querySelector('[cmdk-input]') as HTMLInputElement;
              if (searchInput?.value && !options.some(opt => opt.label.toLowerCase() === searchInput.value.toLowerCase())) {
                onChange(searchInput.value);
                setOpen(false);
              }
            }
          }}
        >
          <CommandInput placeholder={placeholder} />
          <CommandList>
            <CommandEmpty className="py-2 px-4 text-sm flex flex-col gap-2">
              <span>{emptyMessage}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const searchInput = document.querySelector('[cmdk-input]') as HTMLInputElement;
                  if (searchInput?.value) {
                    onChange(searchInput.value);
                    setOpen(false);
                  }
                }}
              >
                Use custom value
              </Button>
            </CommandEmpty>
            <CommandGroup>
              {options.map((opt) => (
                <CommandItem
                  key={opt.value}
                  value={opt.value}
                  onSelect={(currentValue) => {
                    onChange(currentValue === value ? "" : currentValue);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === opt.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {opt.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

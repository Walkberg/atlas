import { useState } from "react";
import {
  EmojiPicker,
  EmojiPickerSearch,
  EmojiPickerContent,
  EmojiPickerFooter,
} from "@/components/ui/emoji-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface PageIconPickerProps {
  onSelect: (emoji: string) => void;
  children: React.ReactNode;
}

export function PageIconPicker({ onSelect, children }: PageIconPickerProps) {
  const [open, setOpen] = useState(false);

  const handleSelect = (emoji: { emoji: string }) => {
    onSelect(emoji.emoji);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="p-0 w-fit" align="start">
        <EmojiPicker onEmojiSelect={handleSelect} className="h-[320px]">
          <EmojiPickerSearch />
          <EmojiPickerContent className="overflow-y-auto" />
          <EmojiPickerFooter />
        </EmojiPicker>
      </PopoverContent>
    </Popover>
  );
}

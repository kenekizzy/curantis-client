"use client";

import { useRef, useState } from "react";
import { Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ChatInput({
  onSend,
  onTyping,
  onAttach,
}: {
  onSend: (text: string) => void;
  onTyping: () => void;
  onAttach: (file: File) => void;
}) {
  const [draft, setDraft] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const send = () => {
    if (!draft.trim()) return;
    onSend(draft);
    setDraft("");
  };

  return (
    <div className="flex gap-1.5 border-t border-border p-2">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onAttach(file);
          event.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => fileInputRef.current?.click()}
        aria-label="Attach a file"
      >
        <Paperclip className="size-4" />
      </Button>
      <Input
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          onTyping();
        }}
        onKeyDown={(event) => event.key === "Enter" && send()}
        placeholder="Type a message..."
        className="flex-1"
      />
      <Button onClick={send}>Send</Button>
    </div>
  );
}

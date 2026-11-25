import type { ChatMessage } from "@/store/slices/chat.slice";

export function MessageBubble({
  message,
  isOwn,
}: {
  message: ChatMessage;
  isOwn: boolean;
}) {
  return (
    <div
      className={`max-w-[70%] rounded-lg px-2.5 py-1.5 text-xs ${
        isOwn ? "ml-auto bg-brand-600 text-white" : "bg-muted"
      } ${message.status === "sending" ? "opacity-60" : ""}`}
    >
      {message.text}
      {message.fileUrl ? (
        <a
          href={message.fileUrl}
          target="_blank"
          rel="noreferrer"
          className="block underline"
        >
          Attachment
        </a>
      ) : null}
    </div>
  );
}

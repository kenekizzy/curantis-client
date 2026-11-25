export function TypingIndicator({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return <p className="text-[11px] italic text-muted-foreground">Typing...</p>;
}

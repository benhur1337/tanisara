import { paragraphs } from "@/lib/i18n";

export function Prose({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`measure space-y-4 ${className}`}>
      {paragraphs(text).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

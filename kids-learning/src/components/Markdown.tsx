// Tiny, safe markdown renderer (headings, lists, bold) — no HTML injection.
import { Fragment } from "react";

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

export default function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-2 leading-relaxed">
      {text.split("\n").map((line, i) => {
        const t = line.trim();
        if (!t) return null;
        const h = t.match(/^(#{1,4})\s+(.*)$/);
        if (h) return <h3 key={i} className="pt-2 text-lg font-extrabold">{inline(h[2])}</h3>;
        const li = t.match(/^(?:[-*]|\d+[.)])\s+(.*)$/);
        if (li) return <p key={i} className="pl-4">• {inline(li[1])}</p>;
        return <p key={i}>{inline(t)}</p>;
      })}
    </div>
  );
}

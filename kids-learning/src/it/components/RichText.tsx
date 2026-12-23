// Plain text with `inline code` and ``` blocks. Nothing is rendered as HTML.
export function RichText({ children }: { children: string }) {
  return children.split(/```(?:[a-z]*\n)?/).map((block, b) =>
    b % 2 ? (
      <pre key={b} className="my-2 overflow-x-auto rounded-lg bg-it-ink p-3 font-mono text-sm text-white">{block.trimEnd()}</pre>
    ) : (
      <span key={b} className="whitespace-pre-wrap">
        {block.split("`").map((part, i) =>
          i % 2 ? (
            <code key={i} className="rounded bg-it-soft px-1.5 py-0.5 font-mono text-[0.9em]">{part}</code>
          ) : (
            part
          ),
        )}
      </span>
    ),
  );
}

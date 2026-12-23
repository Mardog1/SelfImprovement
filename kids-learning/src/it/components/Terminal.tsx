"use client";

import "@xterm/xterm/css/xterm.css";
import { useEffect, useRef, useState } from "react";
import type { LabSession } from "@/it/lab-actions";

// A shell in the lab machine. The browser talks to it directly; the token opens only this machine.
export function Terminal({ session, onLost }: { session: LabSession; onLost: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"connecting" | "open" | "closed">("connecting");

  useEffect(() => {
    let ended = false;
    let cleanup = () => {};
    (async () => {
      const [{ Terminal: XTerm }, { FitAddon }] = await Promise.all([import("@xterm/xterm"), import("@xterm/addon-fit")]);
      if (ended || !box.current) return;
      const term = new XTerm({ fontSize: 15, cursorBlink: true, theme: { background: "#17181c", cursor: "#f4b81f" } });
      const fit = new FitAddon();
      term.loadAddon(fit);
      term.open(box.current);
      fit.fit();
      const ws = new WebSocket(`${session.url}?token=${encodeURIComponent(session.token)}`);
      ws.binaryType = "arraybuffer";
      const send = (x: string | Uint8Array<ArrayBuffer>) => ws.readyState === WebSocket.OPEN && ws.send(x);
      ws.onopen = () => {
        setState("open");
        send(
          JSON.stringify({
            type: "start",
            command: "bash",
            args: ["--norc", "-i"],
            env: ["TERM=xterm-256color", "LANG=C.UTF-8", "PS1=\\[\\e[1;33m\\]lab\\[\\e[0m\\]:\\w\\$ "],
            cwd: "/lab",
            cols: term.cols,
            rows: term.rows,
          }),
        );
        term.focus();
      };
      ws.onmessage = (e) => {
        if (typeof e.data !== "string") return term.write(new Uint8Array(e.data));
        try {
          JSON.parse(e.data); // control message, such as the shell's exit code
        } catch {
          term.write(e.data);
        }
      };
      ws.onclose = () => !ended && setState("closed");
      // Keystrokes go as bytes, control messages as text.
      const typed = term.onData((d) => send(new TextEncoder().encode(d)));
      const sized = term.onResize(({ cols, rows }) => send(JSON.stringify({ type: "resize", cols, rows })));
      const watch = new ResizeObserver(() => fit.fit());
      watch.observe(box.current);
      cleanup = () => {
        watch.disconnect();
        typed.dispose();
        sized.dispose();
        ws.close();
        term.dispose();
      };
    })();
    return () => {
      ended = true;
      cleanup();
    };
  }, [session]);

  return (
    <div className="relative h-[60vh] min-h-80 rounded-2xl border-[3px] border-it-ink bg-it-ink p-3 lg:h-full" aria-label="Терминал">
      <div ref={box} className="h-full" />
      {state === "connecting" && <p className="absolute inset-0 grid place-content-center text-white">Терминалд холбогдож байна…</p>}
      {state === "closed" && (
        <div className="absolute inset-0 grid place-content-center gap-3 rounded-xl bg-it-ink/90 text-center text-white">
          <p>Терминал хаагдлаа.</p>
          <button className="it-btn-light text-it-ink" onClick={onLost}>Дахин холбогдох</button>
        </div>
      )}
    </div>
  );
}

# IT part (/margad)

The owner's IT learning track, inside the same app as the kids' site. Pages are in `src/app/margad`, everything else here.

- Only the `admin` role gets in: `src/app/margad/layout.tsx` guards the pages, and `ownerOnly()` (lib/gate.ts) guards every server action. New actions must call it, because a layout does not protect them.
- Styles and colours are prefixed `it-` (`theme.css`, `src/app/margad/it.css`) so they do not touch the kids' design.
- AI: only lib/ai.ts knows the provider. Needs `ANTHROPIC_API_KEY`; `AI_MODEL` is optional (default Claude Sonnet).
- Labs run in temporary Vercel Sandboxes (lab-actions.ts). On Vercel nothing needs setting up. Locally, run `vercel link` once, then `vercel env pull .env.development.local` when the 12-hour token expires.
- Progress is stored in the browser for now (lib/store.ts), so it does not follow you to another address or device.

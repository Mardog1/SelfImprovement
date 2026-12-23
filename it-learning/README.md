# IT ур чадварын мод (owner's IT learning track)

Next.js 16 + Tailwind 4. Supabase (migrations in supabase/migrations) and Claude API come in later steps.

## Run locally (Windows)
    npm install
    copy .env.example .env.local   # then fill keys yourself, never paste them in chat
    npm run dev                    # http://localhost:3002 (kids site uses 3000)

## Step 1 (done): placement test
- 40 original questions in cert-exam style across 8 skill-tree topics (incl. Containers & DevOps before Cloud) (src/lib/questions.ts)
- Score per topic; >= 80% marks a node mastered and unlocks its children (src/lib/progress.ts)
- Result stored in the browser for now; Supabase table it_placement_results is ready for when the project is connected.

## Step 2 (done): daily 1-hour lesson
- 8 topics x 6 units (src/lib/curriculum.ts); units without a `lesson` are written by AI when first opened
- A session is read 15 min, hands-on 30 min, quiz 15 min; 75% passes. The timer is a guide and never locks anything.
- Streak, XP and the session in progress are stored in the browser (src/lib/store.ts)
- Answer choices are shown in a shuffled, stable order (src/lib/shuffle.ts)

## Step 3 (done): AI tutor
- Ask a question inside any lesson, get extra questions on what you missed, and have unwritten lessons written for you (src/app/actions.ts)
- Provider and model live only in src/lib/ai.ts; `AI_MODEL` switches between Claude models
- The key stays on the server. Outside `npm run dev`, AI needs `AI_PASSCODE`; without it AI is off
- After an exam AI analyses the answers (`analyzeResults`). The saved analysis is then used when AI writes lessons (`writeLesson`), including a personal version of the ready-made ones

## Labs
- Task list on the left, a real Linux terminal on the right, checked on the machine itself (src/lib/labs.ts, src/lib/lab-bash.ts)
- Each lab is a temporary Vercel Sandbox (src/app/lab-actions.ts): 40 minutes, no internet. Free on the Hobby plan within its monthly quota
- Locally, run `vercel link` once, then `vercel env pull .env.development.local` when the 12-hour token expires. On Vercel nothing is needed except `AI_PASSCODE`

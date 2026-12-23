# IT ур чадварын мод (owner's IT learning track)

Next.js 16 + Tailwind 4. Supabase (migrations in supabase/migrations) and Claude API come in later steps.

## Run locally (Windows)
    npm install
    copy .env.example .env.local   # then fill keys yourself, never paste them in chat
    npm run dev                    # http://localhost:3001 (kids site uses 3000)

## Step 1 (done): placement test
- 40 original questions in cert-exam style across 8 skill-tree topics (incl. Containers & DevOps before Cloud) (src/lib/questions.ts)
- Score per topic; >= 80% marks a node mastered and unlocks its children (src/lib/progress.ts)
- Result stored in the browser for now; Supabase table it_placement_results is ready for when the project is connected.

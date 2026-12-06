# Session Notes & Card Polish Roadmap

_Last updated: 2026-12-06_

## 1. Current Branch & Recent Changes
- **Active branch:** `chore/delegation-cleanup-and-mutation-fixes` (`8578db8`)
- **`origin/master`:** `83c3360` (PR #30 already merged `0277a7f` and all earlier prompt/visual work).
- **Latest commit on branch (`8578db8`):**
  - Renamed execution mode toggle labels from `JS (Fast)` / `TS (Strict Type Check)` to `JavaScript` / `TypeScript` in `src/components/practice/EditorToolbar.tsx`, `src/components/PracticeArena.tsx`, `src/components/practice/EditorToolbar.test.tsx`, and `src/components/PracticeArenaExecutionMode.test.tsx`.
  - Ready to merge into `master` via GitHub PR (`base: master` ← `compare: chore/delegation-cleanup-and-mutation-fixes`).

---

## 2. What Was Recently Built (`1676737` → `0277a7f`)
- **New visual diagram renderers** in `src/components/MarkdownContent.tsx`:
  - `src/components/LinkedListBlock.tsx` (```` ```linked-list ````)
  - `src/components/GridBoardBlock.tsx` (```` ```grid-board ````)
  - `src/components/DecisionTreeBlock.tsx` (```` ```decision-tree ````)
  - Side-by-side TypeScript `interface` / `type` column cards (`parseTypeDefinitionColumns`)
- **Shared prompt partials** in `scripts/cards/partials/`:
  - `linked-list-explanation.md`
  - `binary-search-explanation.md`
  - `backtracking-explanation.md` (included across all 7 backtracking cards)
- **Formatting & contracts:**
  - Standardized backticked signature headings, top `interface` blocks for `ListNode` / `TreeNode` / `GraphNode`, `ContractTable` cleanup, and `MedianFinder` KaTeX spacing.

---

## 3. Items You Planned to Come Back To
1. **Backtracking partial wording (`scripts/cards/partials/backtracking-explanation.md`)**
   - You liked the structure and `decision-tree` visual, and noted you wanted to refine/redo some of the prose wording later.
2. **TypeScript `interface` / `type` block standardization**
   - Right now, `promptSeed` ```` ```ts ```` blocks are the single source of truth feeding:
     - Side-by-side UI type cards (`src/components/MarkdownContent.tsx`)
     - Ambient TypeScript typechecking (`src/utils/typeChecker.ts` via `src/utils/cardPromptTypes.ts`)
     - `// Preloaded in scope: ...` comments & redundant-input warnings (`getCardPreloadedScopeInfo` / `detectRedundantScopeInput`)
     - Stripping predefined types from revealed `.ref.ts` solutions (`src/components/evaluation/SolutionRevealSection.tsx`)
   - **Future option (tabled for later):** If you want stricter enforcement without changing the `Topic` schema, add a build-time/test check verifying every custom `interface`/`type` referenced in `### signature` or `.ref.ts` is declared in `.prompt.txt` (or auto-surface shared globals like `ListNode`, `TreeNode`, `GraphNode`).

---

## 4. Card-by-Card Polish Progress (444 Cards Total)
- **Completed / Deep-Swept:**
  - `tailwind` (stripped class clues, tightened prompts)
  - `algorithms` families: **Linked Lists**, **Binary Search**, **Trees & Heaps**, **Backtracking**
  - Broad KaTeX / `array-trace` / heading pass across `react`, `react-components`, `dom-browser`, and `testing-tooling`
- **Next Up to Review Closely:**
  - Remaining `algorithms` families: **Dynamic Programming**, **Graphs**, **Sliding Window / Two Pointers / Monotonic Stack**
  - Other tracks: `d3`, `graphql`, `graphql-server`, `sql-postgres`, `typescript-patterns`, `nextjs`, `async-js`, `node`, `js-utilities`

---

## 5. Upcoming Goals (After Existing Cards Are Dialed In)
- Expand into new tracks listed in `TOPIC_EXPANSION_ROADMAP.md` (Section 11 + unbuilt tracks):
  - **New candidate tracks:** `ai-engineering`, `state-machines`, `resilience-patterns`, `browser-apis`
  - **Existing roadmap tracks:** `realtime-streaming`, `web-performance`, `offline-storage`, `frontend-security`

---

## 6. Quick Workflow Reminder (`AGENTS.md`)
- **After editing any card source (`scripts/cards/*`):**
  1. `npm run build:cards`
  2. `GROQ_API_KEY=unused node scripts/enrich-complexities.mjs`
  3. `npm test`
  4. `npm run check:cards`
- **Before committing/pushing any code change:**
  - `npx tsc -b`
  - `npm run lint`
  - `npm test`
- **Git rule:** Work on a branch and merge via PR—do **not** push directly to `master` (pushing `master` triggers a deploy).

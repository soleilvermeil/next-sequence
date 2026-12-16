<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Séquencr — agent notes

## Lesson-plan columns (current)

The visible table follows `SYSTEM.md`: nine columns, field keys in `LESSON_PLAN_FIELD_KEYS` (`lib/types.ts`):

| Field key | EN | FR |
|---|---|---|
| `stage` | Stage, approximate duration | Étape, temps approximatif |
| `task` | Task | Tâche |
| `taskObjectives` | Task objective(s) | Objectif(s) de la tâche |
| `teacherActions` | Teacher's actions | Actions du maître |
| `studentsActions` | Students' actions | Actions des élèves |
| `remedialMeasures` | Remedial measures | Remédiations |
| `workingArrangements` | Working arrangements | Modalités de travail |
| `materialsResources` | Materials and resources | Matériel et support |
| `recordsEvidence` | Records / Evidence | Traces |

- Registry: `lib/columns.ts`
- Configs (which columns are shown): `lib/configs.ts` — default is `detailed` (all nine)
- AI system prompt: `SYSTEM.md` loaded in `lib/ai/sequence-mcp.ts`, plus an app adaptation that maps columns → MCP fields (do **not** ask the model to print a Markdown table)
- Labels: `lib/i18n/messages.ts` (`en` / `fr`)

When adding or renaming plan columns, update types, registry, configs, i18n, MCP tool schemas, xlsx import/export, and `SYSTEM.md` together.

## Do not delete — dormant features still in the codebase

These remain implemented on purpose. Prefer reuse over rewriting if you reconnect them to the UI.

### Legacy row fields (still on `ActivityRow`)

Kept for xlsx backward compatibility and as fallbacks in teleprompter / timeline / documents labels:

- `activityTitle`, `activity`, `boardContent`, `projectiveDialogue`
- `anticipatedDifficulties`, `supportStrategies`
- `activityType` (+ `lib/activity-types.ts`, select UI in `SequenceCell`)

Import maps old headers → legacy fields, then `hydrateLessonPlanFieldsFromLegacy` (`lib/sequence.ts`) best-effort fills the nine new fields. Some mappings are imperfect (e.g. board content → materials); that is accepted.

**Do not reintroduce these as the primary visible columns** unless product direction changes. Do not duplicate a parallel “activity description” column next to `task`.

### Numeric duration + automatic wall-clock times

Still computed in `recomputeTimes` / `lib/time.ts`:

- `duration` (minutes) — not a visible plan column; teleprompter and timeline need it
- `startTime` / `endTime` / `startTimeManual` — chaining and sync play mode
- Config `hasTiming` exists but current configs set it `false` because schedule columns are hidden

AI tools still accept `duration` / `startTime`; duration can also be inferred from `stage` text via `parseDurationFromStage`.

If you re-enable a timed table view, add those keys back to a config’s `columns` and set `hasTiming: true` — do not rebuild the time engine.

### Teleprompter (play mode)

`components/organisms/PlayMode.tsx` + toolbar entry. Uses `duration` / start times, and display helpers `rowHeadline` / `rowBodyText` / `rowRemedialText` (prefer new fields, fall back to legacy). Extend those helpers instead of hardcoding `activityTitle` again.

### Per-row documents

`lib/documents.ts`, document sheet in xlsx, MCP `create_document` / `update_document` / `delete_document`, UI icons + `DocumentModal`. Independent of column layout — keep when changing the table.

### Institutional theoretical lenses

Feature-flagged via `lib/features.ts` (`INSTITUTIONAL_FEATURES_ENABLED`). Framework columns (`variation`, `semiotic`, `communicative`, `misunderstandings`, `metacognition`), editors under `components/organisms/institutional/`, MCP `update_institutional` / insert_row lens args. When the flag is off, code paths stay; do not delete them to “simplify” the table.

### PDF / timeline export

`lib/pdf.ts`, `lib/timeline-export.ts`, toolbar menus. PDF presets follow configs. Timeline still needs numeric `duration`.

## Import / export

- Export writes the **current config’s** visible (non-framework) columns with localized headers.
- Import accepts current and legacy headers (`fieldKeyFromExportLabel` aliases in `lib/columns.ts`). Unmatched columns are warned and skipped.

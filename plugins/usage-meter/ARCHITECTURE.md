# Architecture

Claude Code mod (function hooks plugin). No build step, no dependencies.

| File | Role |
| --- | --- |
| `.claude-plugin/plugin.json` | Manifest, version |
| `types/index.d.ts` | `$.state` contract: `usage` (Claude windows + now, one write), `codexUsage` (Codex windows) |
| `hooks/config.ts` | Every tunable: window definitions, thresholds, widths, colors, glyphs, where Codex's files are and how much of them to read |
| `hooks/pace.ts` | Pure logic: window readings, pace math, expiring elapsed windows, formatting. No `$`, no drawing |
| `hooks/codex.ts` | Pure logic: finds the newest `rate_limits` in a block of Codex session text and maps it to windows. No `$` |
| `hooks/codex-source.ts` | Uses `$.env`, `$.fs`: locates Codex home, picks the newest session files, reads their tail |
| `hooks/register.tsx` | Hooks: data in, state, drawing |
| `hooks/usage-meter.test.tsx` | `claude plugin test .` |

## Data flow

1. `session.start`: seed Claude windows from `$.session.usage()`, read Codex's latest windows, start a one-minute timer that refreshes `now` and the Codex reading.
2. `session.measure` (engine push after each turn and whenever a window moves a point): `record` writes Claude windows and time in one update; Codex is read again.
3. `ui.render` on `AbovePrompt`: reads both atoms, runs `pace.ts`, draws one row per source in a column (Claude, then Codex). Reads subscribe, so writes redraw.

## Codex source

Codex appends a `token_count` event to `<codex home>/sessions/<year>/<month>/<day>/rollout-*.jsonl` after each model turn, carrying `"rate_limits":{"limit_id":"codex","primary":{"used_percent","window_minutes":300,"resets_at"},"secondary":{... "window_minutes":10080 ...}}`. Session files run to hundreds of MiB, so only the last 1 MiB of the newest files is read.

- Files: the three newest day folders, newest by modification time first, up to five tried until one holds a reading.
- Parse: scan backward for `"rate_limits":`, take the balanced `{...}`, skip a candidate that is cut off, does not parse, is `null`, or belongs to another `limit_id`.
- Map: `window_minutes` 300 and 10080 become `five_hour` and `seven_day` (matched against `WINDOW_DEFINITIONS`), any other length keeps its minutes as its label and gets no pace. `resets_at` seconds become an ISO date.
- Freshness: Codex only reports while it runs, so a window whose reset has passed is drawn as 0% with no countdown (`expireElapsedWindows`).
- Failure: any missing folder or unreadable file means no reading, so no Codex row. Nothing is thrown at the render.

## Pace model

Window start = `resetsAt - duration`. Even pace = elapsed share x 100. Projection = used / elapsed share (hidden in the first 2% of the week). Time to limit = remaining percent / average rate so far; when it falls before reset the pace turns red. Each row has its own weekly pace.

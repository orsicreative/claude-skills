# Changelog

## 0.2.0 - 2026-12-20

- Each row starts with its own name (`✻ claude`, `◆ codex`) so the two read the same.
- Codex row under the Claude row: Codex's 5-hour and weekly windows with the same bars, percent used, reset countdown and weekly pace.
- Read from the `rate_limits` Codex writes into its own session files (`<codex home>/sessions/<year>/<month>/<day>/*.jsonl`), from the end of the newest file only, refreshed every minute and after each turn. `CODEX_HOME` is honored.
- A Codex window whose reset time has passed reads 0% until Codex reports again, so a stale reading never shows as live.
- No Codex install, no reading yet, or an account with no Claude limits: the matching row is simply not drawn.

## 0.1.0 - 2026-11-25

- Usage row above the prompt: 5-hour and weekly windows with bars, percent used and reset countdown.
- Weekly pace tracker: points vs even pace, projection at reset, time to limit, daily budget.
- One line, items spread evenly across the row, cut with … instead of wrapping.

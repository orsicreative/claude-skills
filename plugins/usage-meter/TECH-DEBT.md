# Tech debt / cleanup

- Pace uses the average rate since the window opened. A recent-rate figure (last few hours, from stored samples) would react faster to a heavy session.
- `Progress` element dropped for text bars: the test harness table lacked it. Revisit for native bars on desktop/mobile.
- Not type-checked with `tsc` yet (TypeScript not installed); `claude plugin validate` type-checks the modules and tests pass.
- Window durations for `five_hour` / `seven_day` are assumed (5h, 7d). An unknown kind shows without pace.
- Codex numbers come from Codex's undocumented session-file format (`"rate_limits":{"primary","secondary"}`), so a Codex update can break the parser. Parsing is isolated in `hooks/codex.ts` with tests; there is no public Codex API for limits to use instead.
- The Codex reading is only as fresh as Codex's last model turn, and the newest session file is chosen from the three newest day folders. A session resumed after more than three newer day folders were written to would be missed.
- Codex reading is polled every minute rather than watched: reads up to 1 MiB each time. A change check on file size and modification time would skip the read when nothing moved.

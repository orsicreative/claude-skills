# usage-meter

Shows your Claude usage limits on one line above the prompt while you work, and your Codex limits on a second line under it when Codex is installed:

```
✻ claude 5h ━━━──── 42% 1h 12m       7d ━━━━━─── 60% 3d 12h       pace ▲ +10 pts → 120%
◆ codex 5h ━━────── 19% 3h 0m       7d ━─────── 18% 6d 10h       pace ▲ +9 pts → 207%
```

- **5h** and **7d** windows: bar, percent used and time until reset. Bars turn amber at 75% and red at 90%.
- **pace**: points ahead of (`+`) or behind (`-`) an even spread across the week, and where you land at reset if you keep this rate. `▼` under pace, `●` on pace (within 5 points), `▲` ahead of pace; red when the current rate hits the limit before reset.

Items spread evenly across each row and cut short with `…` on narrow terminals instead of wrapping.

Claude's figures come from the rate-limit data of Claude's own responses, so they appear after the first reply of a session. Accounts with no usage limits (API key billing) get no Claude row.

Codex's figures come from the limits Codex records in its own session files (`~/.codex/sessions`, or `$CODEX_HOME/sessions`), so they are as fresh as Codex's last turn and are re-read every minute. A window that has reset since then shows 0%. No Codex install or no reading yet means no Codex row. The meter only reads those files; nothing is sent anywhere.

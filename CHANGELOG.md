# Changelog

## 1.5.0 — 2026-12-31
- `/ticket-sizing`: suggests story points for tickets, with why, what would change each size, splits for oversized ones and open questions. The scale lives in `references/sizes.json`; a project can replace it with `.claude/ticket-sizes.json`. Never turns points into hours or compares people, and writes to a tracker only after a yes.
- `/sprint-planning` drafts a sprint from tracker tickets using the capacity given or recent completed points. It checks Discovery tickets against the team's workflow, shows pending points separately and reviews the draft with `/plan-review`. It shares sizing and point-saving rules with `/ticket-sizing` and saves only approved changes.

## usage-meter 0.2.0 — 2026-12-20
- `usage-meter` shows Codex's limits on a second row under Claude's: its 5-hour and weekly windows with bars, percent used, reset countdown and the weekly pace. The numbers come from the `rate_limits` Codex records in its own session files, read from the end of the newest file each minute. No Codex install, no row. Details in `plugins/usage-meter/CHANGELOG.md`.

## usage-meter 0.1.0 — 2026-11-25
- New plugin `usage-meter`: a mod showing the 5-hour and weekly usage windows above the prompt, with a weekly pace tracker (points vs an even week, projection at reset, red when on track to hit the limit), all on one line. Its own changelog is in `plugins/usage-meter/CHANGELOG.md`.

## 1.4.0 — 2026-11-03
- `/ux-audit`: reviews front-end UI against UX laws (choice overload, chunking, cognitive load, Doherty threshold, Fitts's law, Hick's law, Jakob's law, common region, serial position effect), based on Laws of UX (lawsofux.com) by Jon Yablonski. Laws live in `references/laws.md`, one section each, so more can be added without touching the process. Reads the project's own bar first (CLAUDE.md, design system, story acceptance criteria) and flags hand-rolled versions of shared patterns. Treats the laws as heuristics: likely-deliberate deviations are reported as questions, not defects. Reviews live with Chrome DevTools MCP (screenshots at desktop and phone width, click-through, feedback timing) when a URL exists, statically otherwise. Hands target size and contrast to `/accessibility-audit` and response time to `/core-web-vitals`. Doesn't edit files unless asked; with no target it audits the current diff.

## 1.3.0 — 2026-10-14
- `/accessibility-audit`: audits front-end changes against WCAG 2.2 AA (no 4.1.1 Parsing). Stack-agnostic version of a Shopify-theme skill. Reads the project's own a11y bar first (CLAUDE.md, design system, lint and CI a11y rules) and flags hand-rolled versions of sanctioned components. Prefers native HTML over ARIA and JS. Tests live with Chrome DevTools MCP (Lighthouse, accessibility tree, keyboard walk, reflow, reduced motion) when a URL exists, reviews statically otherwise. Contrast set by CMS settings, runtime tokens or media is flagged as a manual check, not a fail. Doesn't edit files unless asked; with no target it audits the current diff.

## 1.2.0 — 2026-10-08
- `/core-web-vitals`: reviews front-end changes for LCP, CLS and INP (not FID). Reads the project's own budgets and conventions first, falls back to Google's "good" thresholds, and judges what the change adds rather than the page total. Measures with Chrome DevTools MCP when a live target exists, reviews statically otherwise, and doesn't edit files unless asked.
- `/code-audit`: takes an explicit target with an argument hint. With no target it audits the uncommitted changes, and asks when there are none instead of auditing the whole repo. `/core-web-vitals` asks the same way.

## 1.1.1 — 2026-10-08
- `/user-story`: frontend-design is invoked through the Skill tool (the old "/frontend-design" wording never fired during autorun). Also triggers on the `frontend-design` flag and on the first UI story of a project with no visual design yet.
- `/epic-planning`: always flags `frontend-design` on the first UI story of a new project; autorun records the chosen design direction in `plan.md` so later stories follow it.
- Autorun reads every skill file it uses up front. Each epic's code audit runs in full before the next epic starts and saves its report to `plans/<slug>/audit-epic-<id>.md`. `progress.json` points `audit` to that file instead of saying `done`, and records only what actually ran. Other session modes (e.g. lazy or minimal) can't skip workflow steps.
- Autorun writes `progress.json` at explicit points (story start, built, blocked, audit done) instead of the vague "after every step".

## 1.1.0 — 2026-10-07
- `/project-planning`: break a project into epics with paste-ready `/epic-planning` blocks, engineering review; tracker capture and optional autorun (plan only, or plan and build epic by epic).
- `/plan-review`: engineering-manager review of epic/story order against the code (collisions, migration order, contract breaks, parallel lanes). Runs automatically in both planners.
- `/user-story`: pre-build safety check using `/plan-review`'s checks (dependencies built, conflicting branches/PRs, contract or migration breaks); stops if the story will break something. Also checks sibling stories (built or not) that share code and decides which one owns the shared change.
- Epic order is a business-level best guess: the project review stays coarse and provisional, epic and story reviews report cross-epic findings, and plan-only autorun ends with a reconcile step showing what changed against the project plan.
- Adding new code to a shared file no longer counts as a collision; only changes to the same existing code do.
- Plan-and-build autorun runs `/code-audit` (duplication and dead code) after each epic and once across the whole project, so stories don't each write their own version of the same function.
- Autorun keeps a progress file in `plans/<slug>/` (`plan.md` plus `progress.json`, updated after every step), so a new session can resume from the next unbuilt story.
- Planners show only the summary (no duplicated working steps).
- Shared-code findings travel down the chain as a "Shares code with" line in each `/epic-planning` and `/user-story` block.
- `/epic-planning`: runs `/plan-review` before its summary; respects constraints, scope and settled decisions handed down from `/project-planning`; reuses an epic already created in the tracker; story blocks carry epic and dependencies; optional autorun builds stories through `/user-story` in build order.

## 1.0.0 — 2026-10-07
- dev-workflow plugin: `/epic-planning`, `/user-story`, `/code-audit`.

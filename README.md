# orsicreative-skills

Claude Code plugin marketplace. Two plugins: `dev-workflow`, with five skills that chain together (plan a project into epics, plan each epic into stories, check both plans against the code, build the stories, audit the result), two for sizing tickets and planning a sprint, and standalone Core Web Vitals review, accessibility audit and UX audit; and `usage-meter`, a mod that shows your usage limits above the prompt.

## Install

```
/plugin marketplace add orsicreative/claude-skills
/plugin install dev-workflow@orsicreative-skills
/plugin install usage-meter@orsicreative-skills
```

## Skills

### `/project-planning <project>`
Top of the chain. Breaks a whole project into ordered epics (by capability, never by layer), each with scope boundaries, dependencies, release (MVP or later) and the project-wide constraints every epic must respect. Ends with one self-contained `/epic-planning` block per epic, ready to paste, post to a tracker (Jira, ClickUp, Linear), or autorun in the same session: plan every epic, or go epic by epic, planning each one and building its stories before planning the next against the real code. Plans only, writes no code.

```
/project-planning A client portal where customers manage their account, invoices and support tickets
```

### `/epic-planning <idea>`
Breaks one large idea into ordered, vertically sliced user stories, each with acceptance criteria and ready for `/user-story`. Reads CLAUDE.md and the codebase first, asks 2-4 questions that would change the plan's shape, and records everything else as assumptions. Accepts blocks from `/project-planning` and treats their constraints and settled decisions as given. Can autorun its stories through `/user-story` in build order, pausing whenever a story needs a yes, then runs `/code-audit` on the epic's changes to merge duplicated functions. Progress is kept in `plans/<slug>/` so a new session can resume where the last one stopped. Plans only, writes no code.

```
/epic-planning We need an invoice system that lets customers view and pay invoices
```

### `/plan-review [plan]`
Engineering-manager review of a project or epic plan against the real code. Finds where the planned order or parallel work will break things (two items touching the same file or table, migrations in the wrong order, contract changes, half-shipped states) and returns the smallest fix: reorder, add a dependency, move a change to one owner, add a flag, or split out enabling work. Every finding cites `file:line`. Runs automatically inside `/project-planning` and `/epic-planning`, and as a pre-build check in `/user-story`; run it yourself on any existing plan.

```
/plan-review the epic plan above
```

### `/ticket-sizing [tickets]`
Suggests a story point size for each ticket, epic or pasted description: why, what would change it, which to split and what's still unanswered. Checks the code for shared-code risk when it's available and says when it sized from descriptions alone. The default scale is XS (1) to XL (8), in `references/sizes.json`; put a `.claude/ticket-sizes.json` in your project to use your own. Points are never turned into hours or used to compare people. Writes to a tracker only after a yes. Also triggers on its own when you ask to size or estimate tickets.

```
/ticket-sizing PROJ-120 PROJ-134
```

### `/sprint-planning <board, epic or tickets>`
Proposes the next sprint from tickets in Jira, ClickUp, Linear or another connected tracker, including work already in the sprint. Sizes tickets with `/ticket-sizing` and checks readiness against your team's workflow. If your team moves tickets out of Discovery during planning, a ticket that's ready apart from its status counts toward capacity only once you confirm it.

Drafts a sprint using the capacity you give or the average points completed in recent sprints. Reviews the draft with `/plan-review`, then refills and rechecks it if work drops out. Shows committed, pending, move-out, stretch and left-out tickets with reasons. Saves only the exact changes you approve. Plans only, writes no code.

```
/sprint-planning the backlog on our team board, 30 points
```

### `/user-story <story>`
Builds a feature from a user story, treating it as an outcome to reach rather than step-by-step instructions. Writes acceptance criteria (or sharpens ones from `/epic-planning`), follows existing patterns and CLAUDE.md rules, and keeps the diff small. Before building, re-checks that the story is still safe to build now (dependencies built, no sibling story or branch changing the same code, nothing left half-shipped) and stops if not. Asks first only for costly-to-undo decisions or new dependencies. Always ends by reporting assumptions and decisions.

```
/user-story As a customer, I want to download an invoice as PDF so I can file it
```

### `/code-audit [target]`
Line-by-line audit of a file, folder, PR or codebase. Works out what the code is *meant* to do, then fixes it toward that intent: bugs, security, performance, dead code, duplication, standards. Reports before touching anything, sorts fixes by risk, verifies as it goes, and ends with a coverage ledger. Say "audit only" to stop at the report. With no target it audits your uncommitted changes, or asks if there are none. Also triggers on its own when you ask to review, harden or clean up code.

```
/code-audit src/billing
```

### `/core-web-vitals [target]`
Reviews front-end changes for LCP, CLS and INP. Uses the project's own budgets (`lighthouserc`, `budget.json`, bundle size limits, CLAUDE.md) when it has them, otherwise Google's "good" thresholds, and flags what a change adds even when the page total stays under budget. Prefers markup and CSS fixes over JS. Measures with Chrome DevTools MCP when a dev server or URL is available, otherwise reviews statically. Reports `file:line`, the metric hurt, why, and a fix in the project's conventions; it doesn't edit files unless asked. With no target it reviews the current diff. Also triggers on its own after image, above-the-fold, font, third-party script or interaction changes.

```
/core-web-vitals src/components/Hero.tsx
```

### `/accessibility-audit [target]`
Audits front-end changes against WCAG 2.2 AA, including the 2.2 additions (focus not obscured, dragging alternatives, target size, consistent help, redundant entry, accessible authentication). Reads the project's own bar first (CLAUDE.md, design system, `jsx-a11y`/axe/Lighthouse rules in CI) and flags hand-rolled dialogs, drawers or menus when a shared component exists. Prefers native HTML over ARIA and JS. Tests live with Chrome DevTools MCP when a dev server or URL is available (Lighthouse, accessibility tree, keyboard walk, 320 px reflow, reduced motion), otherwise reviews statically and lists what still needs a live or screen reader pass. Contrast that depends on CMS settings, runtime tokens or media is a manual check, not a fail. Reports `file:line`, criterion, severity and fix. Audit only, like `/core-web-vitals`: it doesn't edit files unless asked. With no target it audits the current diff and separates what the change introduced from what was already there.

```
/accessibility-audit src/components/Modal.tsx
```

### `/ux-audit [target]`
Reviews front-end UI against UX laws from [Laws of UX](https://lawsofux.com) by Jon Yablonski: choice overload, chunking, cognitive load, Doherty threshold, Fitts's law, Hick's law, Jakob's law, common region and serial position effect. Picks the laws that fit what changed (option sets, forms, flows, actions, loading states, grouping) instead of running every one. Reads the project's own bar first (CLAUDE.md, design system, the story's acceptance criteria) and flags hand-rolled versions of shared patterns. The laws are heuristics, so deviations that look deliberate come back as questions, not defects. Reviews live with Chrome DevTools MCP when a dev server or URL is available (screenshots at desktop and phone width, click-through, feedback timing), otherwise statically, and lists what still needs a live look. Target size and contrast go to `/accessibility-audit`, response time to `/core-web-vitals`. Reports `file:line` or screen, the user's problem, the law, severity and fix. Audit only: it doesn't edit files unless asked. With no target it audits the current diff.

```
/ux-audit src/pages/Checkout.tsx
```

## Mods

### `usage-meter`
A row above the prompt with your 5-hour and weekly usage windows (percent used, time to reset) and a weekly pace tracker: points ahead of or behind an even week, projected usage at reset, and a warning color when your current rate hits the limit before reset. All on one line, spread evenly across the row. Uses Claude Code's own palette and the ✻ mark, and pairs every color with a symbol or words. Shows nothing on accounts without usage limits. When Codex is installed, a second row under it shows Codex's 5-hour and weekly limits the same way, read from Codex's own session files. Details in [plugins/usage-meter/README.md](plugins/usage-meter/README.md).

```
✻ claude 5h ━━━──── 42% 1h 12m       7d ━━━━━─── 60% 3d 12h       pace ▲ +10 pts → 120%
```

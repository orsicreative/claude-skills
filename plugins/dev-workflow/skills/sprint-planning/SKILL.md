---
name: "sprint-planning"
description: Manually invoke /sprint-planning with a board, sprint, epic, backlog or ticket list. Propose a sprint from Jira, ClickUp, Linear or another tracker based on readiness, dependencies and team capacity.
argument-hint: "our team board, 30 points"
disable-model-invocation: true
---

What to plan from: $ARGUMENTS

Plan ready tickets in a workable order within capacity. Don't write code. Leaving a ticket out with a clear reason is better than committing to one that will stall.

## 1. Read what's in the tracker

Read CLAUDE.md and use the connected tracker. Accept ticket keys or links, an epic, a board, a list or a sprint. State how you interpreted ambiguous names or numbers. Ask for the source if missing, or for ticket text if no tracker is connected.

The target is the next sprint by start date, unless another is named. Gather three groups, reading every page of results:

- **Already in the target sprint.** Reassess every ticket.
- **Potential carryover:** unfinished tickets from the current sprint when planning a later sprint. If it's still running, ask which tickets the team expects to carry over. Reserve capacity only for confirmed carryover.
- **Candidates:** unfinished tickets from the source given that aren't in either group.

Leave out done and cancelled tickets, and mention any that are sitting in the target sprint. Don't count an epic alongside its children, or a sub-task alongside its parent.

For each ticket record its status, priority, points, sprint assignment and links (blocks, is blocked by). Points are often a custom field that a default search leaves out, so ask for that field before concluding a ticket has none.

## 2. Settle capacity and goal

Capacity is one number of points for the whole team, never per person.

- Use the number given. Otherwise average the points completed in the last three finished sprints, and show the figures and dates.
- No usable history (a new board, no finished sprints, unpointed tickets, or sprints too old to reflect the current team): ask. Don't invent a number. If the history is on another board, show it and ask whether it counts.

Ask up to four questions about unresolved details that would change the plan, covering the goal, dates, time off or holidays and must-includes.

## 3. Size

Follow `../ticket-sizing/SKILL.md` (relative to this skill's base directory). Always size confirmed carryover, must-includes and every unfinished ticket already in the target sprint. Count each ticket once. Use existing points for capacity unless the team agrees to a revision. Use suggested points for unpointed tickets.

Work through other candidates in priority order, checking section 4 as you go. For large backlogs, stop once ready work comfortably exceeds capacity or you run out of candidates. Check prerequisites regardless of priority. Resume if later checks leave too little ready work. Say which tickets you didn't reach.

## 4. Classify readiness

If Discovery, Design or a similar status appears and the workflow is unclear, ask once per planning session: "Do tickets need to leave Discovery before sprint planning, or does your team move them forward during planning?" Adapt the question to the board's statuses.

A prerequisite is met if it's done, or if it's in the running sprint and the team expects it to finish there. List each one relied on that way as an assumption.

Read the requirements and acceptance criteria. Apply the first matching classification:

- **Blocked.** The ticket needs info, has unresolved design or decisions that prevent work, or requires a prerequisite that isn't met and can't be delivered first. Also block tickets that must leave their current status before planning. If current or suggested points reach `splitAtPoints`, hold the ticket back until the team explicitly confirms the size for this sprint or splits it; confirmed carryover is exempt from this size hold, because it's already underway. Assess split tickets individually and omit the original.
- **Needs confirmation.** The work appears ready but the status suggests otherwise. If the team advances tickets during planning or the workflow is unknown, flag these tickets together and ask which are ready. Keep them out of committed and stretch totals until confirmed.
- **Ready.** Work can begin once any listed prerequisites are complete. Include confirmed tickets here and flag any outstanding status mismatch.

For each held ticket, say what would make it ready. Confirmation of readiness doesn't authorize a tracker transition.

## 5. Draft the sprint

Choose only ready tickets that fit within capacity in this order, with unmet prerequisites first. Flag blocked must-includes and blocked confirmed carryover for a decision, with the points each would take.

1. Confirmed carryover, at full size unless the team gives remaining points. Use remaining points only for capacity, keeping the original estimate in the tracker.
2. Must-include tickets
3. Ready tickets already in the target sprint, those serving the sprint goal first, then by priority
4. New candidates that serve the sprint goal, by priority
5. Other ready candidates, by priority

Never go over capacity silently. If carryover and must-includes already exceed it, say by how much and ask what comes out. Don't pull in a low-value ticket just to use the last points.

## 6. Review the draft

Read `../plan-review/SKILL.md` (relative to this skill's base directory) and run its section 3 checks on the draft. Verify that each prerequisite is met (section 4) or included ahead of its dependents. Where two tickets change the same code, say which goes first. Without the code, order by stated dependencies and say the order is unverified.

Reorder tickets where that resolves a finding. Hold back anything that would break until the team agrees on a fix. Show the fix or remaining risk beside the affected ticket. Remove dependents whose prerequisites no longer fit. Refill available space from ready candidates in section 5 order and review the revised draft. Stop when the draft is stable or no suitable work fits.

After any revision, including readiness confirmations or changed estimates, repeat the affected checks in sections 4–6 and recalculate the totals against capacity.

## 7. Summary

Give one report for sizing and planning. Lead with sprint name, dates and a one-line goal. State the capacity source (team input or the dated figures used for the average) and evidence checked (descriptions, comments, code).

| Capacity | Committed | Carryover | New work | Remaining | Pending | Stretch |
|---|---|---|---|---|---|---|

Committed = carryover + new work. Remaining = capacity − committed. Pending and stretch are separate.

| Order | Ticket | Points | Reason |
|---|---|---|---|

Mark suggested points with an asterisk and say under the table what it means. Keep each reason to one short line. Include prerequisite keys inline. Flag status discrepancies, fixes and risks beside the affected ticket. Put longer exceptions below the table.

Show only applicable sections. Group tickets sharing a reason and next step. Give the reason once, with count, keys and known point subtotal. Explain exceptions individually.

- **Pending confirmation:** status and confirmation needed. Leave sprint assignments unchanged.
- **Move out:** blocked or excess tickets already in the sprint.
- **Stretch:** ready alternatives if the sprint runs ahead.
- **Left out:** why and what would make held tickets ready. List unreviewed tickets separately.
- **Decisions:** open questions and who can resolve them. Include relevant sizing disagreements and proposed splits.
- **Assumptions:** only those that would change the plan if wrong.

## 8. Refine, then write

Invite revisions. Recheck the plan after each change and show only what changed and the updated totals. Show the full revised plan on request and before final approval. Without a connected tracker or changes to save, stop here.

Apply the shared rules in section 6 of `../ticket-sizing/SKILL.md` to all point updates. List them alongside the exact sprint additions and removals. Only include a status transition if requested, showing the ticket and both statuses. Write only after an explicit yes to that list.

Immediately before saving, reread the target sprint's full ticket list and each affected ticket's status, points and sprint assignment. Compare them with what was recorded when preparing the proposal. If anything has changed, including tickets added to or removed from the sprint, pause all writes, show the differences, recheck the plan and get fresh approval for the revised list. If you can't verify those fields, explain what's missing and leave the tracker unchanged.

Don't create, start or close a sprint unless asked. Report what changed, with links, and anything that failed.

---
name: "ticket-sizing"
description: Use when asked to size, point or estimate tickets, stories, an epic or a backlog. Suggest story points from tracker or pasted text. Also runs inside /sprint-planning. Save only with approval.
argument-hint: "ticket keys or links, an epic, or pasted ticket text"
---

The tickets to size: $ARGUMENTS (if empty, the ones under discussion; if there are none, ask)

Suggest a size for each ticket. Explain your reasoning and uncertainties. The team decides.

## 1. Get the scale

Use `.claude/ticket-sizes.json` in the project if it exists. Otherwise use `references/sizes.json` in the folder this file is in. Both have the same shape: what points mean, the sizes, and the point value at which a ticket should be split (`splitAtPoints`). Use only the sizes listed there, and don't invent in-between values.

Check that the project file is valid JSON with a nonempty `meaning`, a nonempty `sizes` list and a numeric `splitAtPoints` that at least one size reaches. Each entry needs a unique, nonempty `size` name, a unique numeric `points` value and a nonempty `means` description. If the file is invalid, explain what's wrong and ask before using the default scale.

## 2. Get the tickets

- Read each ticket in full: description, acceptance criteria, links and dependencies. Read comments when the description leaves the size open.
- A bare number could be a ticket, an epic, a board or a sprint. Work out which from the tracker, and say in one line how you read it.
- For an epic or a list, size the unfinished tickets. Skip done and cancelled ones unless asked. If asked for a sample, pick a few that differ from each other and say it's a sample.
- Keep existing points and explain any disagreement with your suggestion.
- Without a tracker, ask for any missing ticket text.

## 3. Check the code when you can

If the codebase is available, look at what each ticket would touch before sizing it, above all for shared code. A one-line change in shared code can be bigger than a long change in one place. If you sized from descriptions alone, say so.

## 4. Size

Weigh effort, complexity and unknowns together, against the meanings in the scale. Things that push a size up:

- Code, data or components that other things use
- Several states, brands, stores, roles or devices to check
- A cause or approach nobody has confirmed
- Steps that can't be undone, migrations, or live users affected
- Waiting on another team, a vendor or a decision

Rules:

- Size a clear outcome even when the implementation is uncertain. If the outcome is unclear or missing acceptance criteria could materially change the scope, mark it **needs info** and say what's missing. Don't guess a size.
- If either the current or suggested points reach `splitAtPoints`, propose a split into independently checkable pieces once the scope is clear.
- Never turn points into hours or days, and never compare people by them.
- Leave customer names, emails and other personal details out of what you write.

## 5. Report

During `/sprint-planning`, skip the standalone report below. Pass estimates, disagreements, proposed splits and open questions to the planner. Section 6 still applies.

| Ticket | Status | Current | Suggested | Why | What would change it |
|---|---|---|---|---|---|

Show current points or a dash if unpointed. Under Suggested, give the size and points (e.g. L (5)) or **needs info**. Keep each cell to a sentence. Link each ticket when the tracker gives a link.

Then, only where they apply:

- **Split these:** each oversized ticket and the pieces you'd make.
- **Answer before building:** group tickets waiting on the same answer or input. List their keys and who can resolve it.

End with what the sizes are based on (descriptions, comments, code) in one line.

## 6. Shared rules for saving points

These rules apply to both `/ticket-sizing` and `/sprint-planning`.

- Only propose saving new or changed estimates for identifiable tickets in a connected tracker. Never write points for **needs info** tickets.
- If the tracker has no points field or you can't identify it, explain the problem and omit point updates.
- Show each ticket's current and proposed points. Write only after an explicit yes covering those exact values, including any replacements.

When sizing on its own, offer to save eligible updates. During `/sprint-planning`, include them in the sprint's change list and let the planner handle approval and writing once.

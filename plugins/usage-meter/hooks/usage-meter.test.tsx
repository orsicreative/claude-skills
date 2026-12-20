import { expect, test } from 'claude-code/testing'

import { latestCodexWindows, windowKind } from './codex'
import { TIME } from './config'
import { computePace, expireElapsedWindows, formatDuration } from './pace'

const NOW = Date.parse('2026-11-25T12:00:00Z')

const BAND = {
  plugin: 'usage-meter',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 20,
    bodyColumns: 120,
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

// Halfway through the week, 60% used: 10 points ahead, on track to hit the limit.
const WINDOWS = [
  { kind: 'seven_day', percentUsed: 60, resetsAt: new Date(NOW + 3.5 * TIME.MS_PER_DAY).toISOString() },
  { kind: 'five_hour', percentUsed: 42, resetsAt: new Date(NOW + 72 * TIME.MS_PER_MINUTE).toISOString() },
]

const CODEX_HOME = '/home/test/.codex'
const CODEX_DAY_FOLDER = `${CODEX_HOME}/sessions/2026/11/25`
const CODEX_SESSION_FILE = `${CODEX_DAY_FOLDER}/rollout-test.jsonl`
const CODEX_FIVE_HOUR_MINUTES = 300
const CODEX_WEEKLY_MINUTES = 10080

/** The engine hands hooks absolute native paths (E:\\home\\... on Windows); the fake tree is keyed /home/.... */
const normalizedPath = (path: string) => path.replace(/\\/g, '/').replace(/^[A-Za-z]:/, '')

const seconds = (ms: number) => Math.floor(ms / TIME.MS_PER_SECOND)

/** One line of a Codex session file: a token_count event carrying a rate_limits reading. */
function codexLine(options: {
  fiveHourPercent: number
  weeklyPercent: number
  fiveHourResetsAt: number
  weeklyResetsAt: number
  limitId?: string
}) {
  return JSON.stringify({
    timestamp: '2026-11-25T11:59:00.000Z',
    type: 'event_msg',
    payload: {
      type: 'token_count',
      info: null,
      rate_limits: {
        limit_id: options.limitId ?? 'codex',
        limit_name: null,
        primary: {
          used_percent: options.fiveHourPercent,
          window_minutes: CODEX_FIVE_HOUR_MINUTES,
          resets_at: seconds(options.fiveHourResetsAt),
        },
        secondary: {
          used_percent: options.weeklyPercent,
          window_minutes: CODEX_WEEKLY_MINUTES,
          resets_at: seconds(options.weeklyResetsAt),
        },
        credits: { has_credits: false, unlimited: false, balance: '0' },
        plan_type: 'plus',
      },
    },
  })
}

// 19% of the 5h window with 3h left; 33% of the week with 5 days left (2 days in: 4 points ahead of an even pace).
const FRESH_CODEX_LINE = codexLine({
  fiveHourPercent: 19,
  weeklyPercent: 33,
  fiveHourResetsAt: NOW + 3 * TIME.MS_PER_HOUR,
  weeklyResetsAt: NOW + 5 * TIME.MS_PER_DAY,
})

/** A fake Codex home: the session tree, with `fileText` as the one session file. */
function codexFiles(fileText: string | undefined) {
  const folders: Record<string, { name: string; kind: 'file' | 'dir'; size: number; mtimeMs: number }[]> = {
    [`${CODEX_HOME}/sessions`]: [{ name: '2026', kind: 'dir', size: 0, mtimeMs: 0 }],
    [`${CODEX_HOME}/sessions/2026`]: [{ name: '11', kind: 'dir', size: 0, mtimeMs: 0 }],
    [`${CODEX_HOME}/sessions/2026/11`]: [{ name: '25', kind: 'dir', size: 0, mtimeMs: 0 }],
    [CODEX_DAY_FOLDER]:
      fileText === undefined
        ? []
        : [{ name: 'rollout-test.jsonl', kind: 'file', size: fileText.length, mtimeMs: NOW }],
  }
  return { folders, fileText }
}

function engine(on: any, codex: ReturnType<typeof codexFiles> = codexFiles(undefined)) {
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
  on('session.usage', () => ({ value: { startedAt: NOW, context: {}, rateLimits: WINDOWS } }))
  on('clock.now', () => ({ value: NOW }))
  on('clock.every', () => ({ value: undefined }))
  on('env.get', (_: unknown, e: any) => ({ value: e.name === 'CODEX_HOME' ? CODEX_HOME : undefined }))
  on('fs.list', (_: unknown, e: any) => ({ value: codex.folders[normalizedPath(e.path)] ?? [] }))
  on('fs.read', (_: unknown, e: any) => ({
    value: (codex.fileText ?? '').slice(e.offset ?? 0, (e.offset ?? 0) + (e.length ?? Infinity)),
  }))
}

async function bandText($: any) {
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const text = (await ui.findAll({ type: 'Text' })).map((found: any) => found.text).join(' ')
  await ui.unmount()
  return text
}

test('pace math: halfway through the week at 60% is ahead and hits the limit early', () => {
  const pace = computePace(WINDOWS[0]!, NOW)
  expect(pace?.status).toBe('limit')
  expect(Math.round(pace?.deltaPoints ?? 0)).toBe(10)
  expect(Math.round(pace?.projectedPercent ?? 0)).toBe(120)
  expect(formatDuration(pace?.msUntilLimit ?? 0)).toBe('2d 8h')
})

test('pace math: under an even pace', () => {
  const pace = computePace({ ...WINDOWS[0]!, percentUsed: 20 }, NOW)
  expect(pace?.status).toBe('under')
  expect(pace?.msUntilLimit).toBe(undefined)
})

test('a window whose reset has passed reads 0% with no countdown', () => {
  const result = expireElapsedWindows(
    [
      { kind: 'five_hour', percentUsed: 80, resetsAt: new Date(NOW - TIME.MS_PER_MINUTE).toISOString() },
      { kind: 'seven_day', percentUsed: 30, resetsAt: new Date(NOW + TIME.MS_PER_DAY).toISOString() },
    ],
    NOW,
  )
  const [expired, running] = [result[0]!, result[1]!]
  expect(expired.percentUsed).toBe(0)
  expect(expired.resetsAt).toBe(undefined)
  expect(running.percentUsed).toBe(30)
})

test('codex: window lengths map to the 5h and weekly kinds, others keep their minutes', () => {
  expect(windowKind(CODEX_FIVE_HOUR_MINUTES)).toBe('five_hour')
  expect(windowKind(CODEX_WEEKLY_MINUTES)).toBe('seven_day')
  expect(windowKind(45)).toBe('45m')
})

test('codex: the newest reading wins and reset seconds become a date', () => {
  const older = codexLine({
    fiveHourPercent: 5,
    weeklyPercent: 6,
    fiveHourResetsAt: NOW + TIME.MS_PER_HOUR,
    weeklyResetsAt: NOW + TIME.MS_PER_DAY,
  })
  const windows = latestCodexWindows(`${older}\n${FRESH_CODEX_LINE}\n`)
  expect(windows?.length).toBe(2)
  expect(windows?.[0]?.kind).toBe('five_hour')
  expect(windows?.[0]?.percentUsed).toBe(19)
  expect(windows?.[0]?.resetsAt).toBe(new Date(seconds(NOW + 3 * TIME.MS_PER_HOUR) * TIME.MS_PER_SECOND).toISOString())
  expect(windows?.[1]?.kind).toBe('seven_day')
  expect(windows?.[1]?.percentUsed).toBe(33)
})

test('codex: a tail that starts mid-line, null readings and other limit buckets are skipped', () => {
  const otherBucket = codexLine({
    fiveHourPercent: 99,
    weeklyPercent: 99,
    fiveHourResetsAt: NOW + TIME.MS_PER_HOUR,
    weeklyResetsAt: NOW + TIME.MS_PER_DAY,
    limitId: 'something_else',
  })
  const cutStart = `ssage":"cut by the tail","rate_limits":{"primary":{"used_pe\n`
  const text = `${cutStart}${FRESH_CODEX_LINE}\n${otherBucket}\n{"payload":{"rate_limits":null}}\n`
  const windows = latestCodexWindows(text)
  expect(windows?.[0]?.percentUsed).toBe(19)
})

test('codex: no reading at all is null', () => {
  expect(latestCodexWindows('{"type":"event_msg","payload":{"type":"agent_message"}}\n')).toBe(null)
  expect(latestCodexWindows('')).toBe(null)
})

test('the row draws both windows and the pace on one line', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const text = await bandText($)
  expect(text).toContain('42%')
  expect(text).toContain('60%')
  expect(text).toContain('1h 12m')
  expect(text).toContain('+10 pts')
  expect(text).toContain('claude')
})

test('no Codex data draws no Codex row', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  expect((await bandText($)).includes('codex')).toBe(false)
})

test('Codex gets its own row below Claude with its own windows and pace', async ($, on) => {
  engine(on, codexFiles(`${FRESH_CODEX_LINE}\n`))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const text = await bandText($)
  expect(text).toContain('codex')
  expect(text).toContain('19%')
  expect(text).toContain('33%')
  expect(text).toContain('3h 0m')
  expect(text).toContain('+4 pts')
  // Claude's row is still there.
  expect(text).toContain('42%')
  expect(text).toContain('60%')
})

test('a Codex window that has reset since the last reading shows 0%', async ($, on) => {
  const stale = codexLine({
    fiveHourPercent: 88,
    weeklyPercent: 33,
    fiveHourResetsAt: NOW - TIME.MS_PER_HOUR,
    weeklyResetsAt: NOW + 5 * TIME.MS_PER_DAY,
  })
  engine(on, codexFiles(`${stale}\n`))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const text = await bandText($)
  expect(text).toContain('0%')
  expect(text.includes('88%')).toBe(false)
  expect(text).toContain('33%')
})

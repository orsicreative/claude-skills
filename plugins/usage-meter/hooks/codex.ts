// Pure Codex rate-limit parsing: no `$`, no drawing, so it can be tested on its own.
import type { UsageWindow } from '../types'
import { CODEX_SOURCE, TIME, WINDOW_DEFINITIONS } from './config'

type RawWindow = { used_percent?: unknown; window_minutes?: unknown; resets_at?: unknown }
type RawRateLimits = { limit_id?: unknown; primary?: RawWindow | null; secondary?: RawWindow | null }

/** The `{...}` that starts at `start`, or undefined when the text ends before it closes (a cut tail, a line mid-write). */
export function extractJsonObject(text: string, start: number): string | undefined {
  let depth = 0
  let isInString = false
  let isEscaped = false
  for (let index = start; index < text.length; index++) {
    const char = text[index]
    if (isInString) {
      if (isEscaped) isEscaped = false
      else if (char === '\\') isEscaped = true
      else if (char === '"') isInString = false
      continue
    }
    if (char === '"') isInString = true
    else if (char === '{') depth++
    else if (char === '}' && --depth === 0) return text.slice(start, index + 1)
  }
  return undefined
}

/** `five_hour` for a 300-minute window, `seven_day` for 10080; any other length shows as its minutes. */
export function windowKind(windowMinutes: number): string {
  const durationMs = windowMinutes * TIME.MS_PER_MINUTE
  const known = Object.keys(WINDOW_DEFINITIONS).find(kind => WINDOW_DEFINITIONS[kind]?.durationMs === durationMs)
  return known ?? `${windowMinutes}m`
}

function toUsageWindow(raw: RawWindow | null | undefined): UsageWindow | null {
  if (!raw || typeof raw !== 'object') return null
  const { used_percent: usedPercent, window_minutes: windowMinutes, resets_at: resetsAtSeconds } = raw
  if (typeof usedPercent !== 'number' || !Number.isFinite(usedPercent)) return null
  if (typeof windowMinutes !== 'number' || !Number.isFinite(windowMinutes) || windowMinutes <= 0) return null

  const resetsAtMs = typeof resetsAtSeconds === 'number' ? resetsAtSeconds * TIME.MS_PER_SECOND : NaN
  return {
    kind: windowKind(windowMinutes),
    percentUsed: usedPercent,
    resetsAt: Number.isFinite(resetsAtMs) ? new Date(resetsAtMs).toISOString() : undefined,
  }
}

/** The windows of one `rate_limits` value; none when it belongs to another limit bucket or holds no window. */
export function windowsFromRateLimits(rateLimits: RawRateLimits | null | undefined): UsageWindow[] {
  if (!rateLimits || typeof rateLimits !== 'object') return []
  const { limit_id: limitId } = rateLimits
  if (typeof limitId === 'string' && limitId !== CODEX_SOURCE.limitId) return []

  const windows: UsageWindow[] = []
  for (const raw of [rateLimits.primary, rateLimits.secondary]) {
    const window = toUsageWindow(raw)
    if (window) windows.push(window)
  }
  return windows
}

/**
 * The newest usable `rate_limits` in the end of a session file, or null when there is none.
 * The text may start mid-line, so a candidate that does not parse is skipped, not fatal.
 */
export function latestCodexWindows(text: string): UsageWindow[] | null {
  let searchFrom = text.length
  while (searchFrom >= 0) {
    const keyIndex = text.lastIndexOf(CODEX_SOURCE.rateLimitsKey, searchFrom)
    if (keyIndex === -1) return null
    searchFrom = keyIndex - 1

    const objectStart = keyIndex + CODEX_SOURCE.rateLimitsKey.length
    if (text[objectStart] !== '{') continue
    const json = extractJsonObject(text, objectStart)
    if (json === undefined) continue

    let parsed: RawRateLimits
    try {
      parsed = JSON.parse(json)
    } catch {
      continue
    }
    const windows = windowsFromRateLimits(parsed)
    if (windows.length > 0) return windows
  }
  return null
}

// Finds Codex's session files and reads the end of the newest one. Needs `$`; the parsing is in codex.ts.
import type { EngineInterface, FsEntry } from 'claude-code'

import type { UsageWindow } from '../types'
import { latestCodexWindows } from './codex'
import { CODEX_SOURCE } from './config'

type SessionFile = { path: string; size: number; mtimeMs: number }

async function codexHome($: EngineInterface): Promise<string | undefined> {
  const override = await $.env.get('CODEX_HOME')
  if (override) return override
  const home = (await $.env.get('USERPROFILE')) ?? (await $.env.get('HOME'))
  return home ? `${home}/${CODEX_SOURCE.defaultFolderName}` : undefined
}

/** Session files of the newest day folders, newest first by modification time. */
async function newestSessionFiles($: EngineInterface, sessionsRoot: string): Promise<SessionFile[]> {
  const files: SessionFile[] = []
  let dayFoldersRead = 0

  const walk = async (folder: string, depth: number): Promise<void> => {
    if (dayFoldersRead >= CODEX_SOURCE.newestFolderCount) return
    const entries: FsEntry[] = await $.fs.list(folder).catch(() => [])

    if (depth === CODEX_SOURCE.sessionTreeDepth) {
      dayFoldersRead++
      for (const entry of entries) {
        if (entry.kind === 'file' && entry.name.endsWith(CODEX_SOURCE.sessionFileSuffix)) {
          files.push({ path: `${folder}/${entry.name}`, size: entry.size, mtimeMs: entry.mtimeMs })
        }
      }
      return
    }

    // Year, month and day folders are zero-padded numbers, so name order is date order.
    const subfolders = entries
      .filter(entry => entry.kind === 'dir')
      .map(entry => entry.name)
      .sort()
      .reverse()
    for (const name of subfolders) await walk(`${folder}/${name}`, depth + 1)
  }

  await walk(sessionsRoot, 0)
  return files.sort((first, second) => second.mtimeMs - first.mtimeMs).slice(0, CODEX_SOURCE.filesToTry)
}

/**
 * Codex's latest 5-hour and weekly readings, or null when Codex is not installed, has not run, or has no reading.
 * Never rejects: a missing or unreadable folder just means there is no Codex row.
 */
export async function readCodexWindows($: EngineInterface): Promise<UsageWindow[] | null> {
  try {
    const home = await codexHome($)
    if (!home) return null

    const files = await newestSessionFiles($, `${home}/${CODEX_SOURCE.sessionsFolderName}`)
    for (const file of files) {
      const offset = Math.max(0, file.size - CODEX_SOURCE.tailBytes)
      const tail = await $.fs.read(file.path, { offset, length: CODEX_SOURCE.tailBytes })
      const windows = latestCodexWindows(String(tail))
      if (windows) return windows
    }
    return null
  } catch {
    return null
  }
}

// summary.json: the totals and the saving ideas as data for scripts (spec/bot-metrics-summary).
// The worker writes it after each scan; summary.mjs scans and writes it without the panel.
import * as path from 'node:path'
import { readRuns, STATE_DIR, writeState, type Run, type Session } from './collect'
import { build, type Effort, type Filter, type Summary } from './summary'

export const SUMMARY_FILE = path.join(STATE_DIR, 'summary.json')

/** What summary.json holds (spec/bot-metrics-summary): the totals and the saving ideas of a build() result. */
export type SummaryFile = {
  v: 1
  generatedAt: number
  days: number
  filter: Filter
  totals: { tokens: number; calls: number; sessions: number; rereadShare: number; startupAvg: number }
  optimize: {
    id: string; title: string; category: string; now: number; save: number; effort?: Effort
    steps: string[]; bots: [string, number][]; stations: [string, number][]
  }[]
}

export function summaryFile(s: Summary): SummaryFile {
  const w = s.where
  return {
    v: 1,
    generatedAt: s.generatedAt,
    days: s.days,
    filter: w.filter,
    totals: { tokens: w.total, calls: w.calls, sessions: w.sessions, rereadShare: w.rereadShare, startupAvg: w.startupAvg },
    optimize: w.insights.map((i) => ({
      id: i.id, title: i.title, category: i.cat, now: i.now, save: i.save, effort: i.effort,
      steps: i.steps ?? [], bots: i.bots ?? [], stations: i.stations ?? []
    }))
  }
}

/** Each project's factory run log, by project name. */
export function runLogs(sessions: Session[]): Record<string, Run[]> {
  const runs: Record<string, Run[]> = {}
  for (const s of sessions) if (s.project && s.projectPath && !(s.project in runs)) runs[s.project] = readRuns(s.projectPath)
  return runs
}

/** Always the 7-day view without a filter, whatever the panel shows. */
export function writeSummary(sessions: Session[]): void {
  const s = build({ sessions, runs: runLogs(sessions), days: 7, now: Date.now(), markers: [], scan: null, scanning: false })
  writeState(SUMMARY_FILE, JSON.stringify(summaryFile(s)))
}

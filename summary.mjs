#!/usr/bin/env node
// Scans the transcripts now and writes ~/.orca/state/bot-metrics/summary.json, without Orca or the panel.
// Usage: node summary.mjs   (Node 22.18 or newer)
//   Prints the file's path. Exit 1, with the reason, when it could not be written: do not read the old file then.
import { registerHooks } from 'node:module'

// The sources import each other without an extension, as Orca bundles them; Node needs the .ts.
registerHooks({
  resolve: (name, context, next) => next(/^\.\/\w+$/.test(name) ? name + '.ts' : name, context)
})
const { scan } = await import('./src/collect.ts')
const { SUMMARY_FILE, writeSummary } = await import('./src/summaryfile.ts')
writeSummary((await scan(30)).sessions)
console.log(SUMMARY_FILE)

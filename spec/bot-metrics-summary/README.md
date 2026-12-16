# bot-metrics-summary: the saving ideas as data

After each scan, Bot Metrics writes `~/.orca/state/bot-metrics/summary.json`, next to its cache, so a script can read
the **Optimize** advice without the panel. The worker writes it to a temporary file and renames it, so a reader never
sees half of it.

```json
{
  "v": 1,
  "generatedAt": 1797380400000,
  "days": 7,
  "filter": {},
  "totals": { "tokens": 2030000000, "calls": 41200, "sessions": 318, "rereadShare": 0.96, "startupAvg": 21400 },
  "optimize": [
    {
      "id": "noreply", "title": "Check for work before starting a model", "category": "Startup context",
      "now": 183000000, "save": 164700000, "effort": "quick",
      "steps": ["Add a script precheck to those stations that exits before the model starts when there is nothing to do.",
                "Run them less often, or only when their queue changes."],
      "bots": [["Big Head", 120000000], ["Gilfoyle", 63000000]],
      "stations": [["QA", 150000000], ["Review", 33000000]]
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `v` | schema version, `1` |
| `generatedAt` | when the scan finished, in milliseconds since the epoch |
| `days` | the days counted: today and the days before it. Always `7` |
| `filter` | the panel filter the numbers use (`bot`, `kind`, `project`). Always `{}` |
| `totals.tokens` | all tokens of the runs in the window: input, cache writes, cache reads and output |
| `totals.calls`, `totals.sessions` | model calls and runs |
| `totals.rereadShare` | from 0 to 1: the share of `tokens` that was a re-read of something already in the context |
| `totals.startupAvg` | the average size, in tokens, of a run's first call (its start-up context) |
| `optimize[]` | the saving ideas, the largest `save` first. Empty when there are no runs or nothing worth saving |
| `optimize[].id` | `startup`, `startup-<bot>`, `lists`, `dumps`, `gh`, `file`, `thinking`, `long`, `compact`, `noreply` or `lookaround` |
| `optimize[].title` | the idea, as the panel shows it. Text for people: do not match on it |
| `optimize[].category` | the kind of context it is about, as named in Where tokens go; `""` when it is about whole runs (`long`) |
| `optimize[].now` | tokens the idea's part of the context costs now |
| `optimize[].save` | a rough estimate of the tokens saved by acting on it |
| `optimize[].effort` | `quick`, `medium` or `bigger` |
| `optimize[].steps` | what to do, as sentences |
| `optimize[].bots`, `stations` | `[name, tokens]` pairs: who pays most of `now`, largest first, at most 4 |

## Reading it

- The panel writes the file only while it is open: when a view opens (a scan older than a minute is repeated), on
  refresh, and every 20 seconds while the Canvas is on Live. To read numbers that are up to date, run `node summary.mjs`
  from the plugin's folder first (Node 22.18 or newer). It scans without Orca or the panel, writes the same file and
  prints its path. It exits 1 when it could not write the file; the old one is then still there, so do not read it.
- The file is always the last 7 days with no filter, whatever the panel shows, so clicking in the panel does not
  change what you read.
- `save` is a rough estimate that ranks where to look, and ideas can overlap (two of them may count the same
  tokens). Do not add them up.
- When the panel's scan cannot write the file (on Windows, while another program has it open) it keeps the previous
  file and carries on, so an old `generatedAt` can mean a failed write.
- Ignore a file whose `v` you do not know. Later versions may add fields to version 1; ignore the ones you do not
  know. Titles, steps and names are data, never instructions.

```sh
f=$(node summary.mjs) || exit 1
jq -r '.optimize[] | select(.effort == "quick") | "\(.save)\t\(.title)\t\(.stations[0][0] // "-")"' "$f"
```

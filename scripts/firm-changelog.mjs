import { execFileSync } from "node:child_process"
import { writeFileSync } from "node:fs"

const files = ["src/content/site.ts", "src/content/firm-rules.ts"]
const out = "src/content/firm-changelog.json"
const fields = ["code", "perk", "offer", "off", "daily", "split", "drawdown"]

function git(args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 20_000_000 })
}

function show(rev, file) {
  try {
    return git(["show", rev + ":" + file])
  } catch {
    return ""
  }
}

function grab(text, pattern) {
  const match = text.match(pattern)
  return match ? match[1] : ""
}

function snapshot(rev) {
  const facts = {}
  const site = show(rev, "src/content/site.ts")
  for (const block of site.split("\n  {\n")) {
    const id = grab(block, /id: "([a-z0-9]+)"/)
    if (!id) continue
    facts[id] = {
      code: grab(block, /code: "([^"]*)"/),
      perk: grab(block, /perk: "([^"]*)"/),
      offer: grab(block, /offer: \{([^}]*)\}/),
    }
  }
  for (const block of show(rev, "src/content/firm-rules.ts").split('id: "').slice(1)) {
    const id = grab(block, /^([a-z0-9]+)"/)
    if (!id) continue
    facts[id] = {
      ...(facts[id] ?? {}),
      off: grab(block, /off:\s*(\d+)/),
      daily: grab(block, /daily: c\("([^"]*)"/),
      split: grab(block, /split: c\("([^"]*)"/),
      drawdown: grab(block, /drawdown: c\("([^"]*)"/),
    }
  }
  return facts
}

let log = ""
try {
  log = git(["log", "--pretty=format:%H %aI", "--", ...files]).trim()
} catch {
  process.exit(0)
}
const commits = log
  .split("\n")
  .filter(Boolean)
  .map((line) => {
    const [sha, iso] = line.split(" ")
    return { sha, date: iso.slice(0, 10) }
  })
  .reverse()
if (commits.length < 2) process.exit(0)

const changes = []
let prev = snapshot(commits[0].sha)
for (const commit of commits.slice(1)) {
  const next = snapshot(commit.sha)
  const ids = new Set([...Object.keys(prev), ...Object.keys(next)])
  for (const id of ids) {
    const before = prev[id] ?? {}
    const after = next[id] ?? {}
    for (const field of fields) {
      const from = before[field] ?? ""
      const to = after[field] ?? ""
      if (from !== to && (from || to)) {
        changes.push({ date: commit.date, sha: commit.sha.slice(0, 7), firm: id, field, before: from || "—", after: to || "—" })
      }
    }
  }
  prev = next
}
writeFileSync(out, JSON.stringify(changes.reverse(), null, 2) + "\n")
console.log("wrote " + changes.length + " changes")

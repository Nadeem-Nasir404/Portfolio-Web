import { cacheLife } from "next/cache"

/** UTC calendar day, shared for an hour so a live offer can rank without reading the clock on every request. */
export async function todayUTC() {
  "use cache"
  cacheLife("hours")
  return new Date().toISOString().slice(0, 10)
}

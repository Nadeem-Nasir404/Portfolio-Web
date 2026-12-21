import "server-only"

import { cacheLife, cacheTag } from "next/cache"

import { defaultFirmRates } from "./config"
import { db } from "./db"
import type { FirmRate } from "./rates"

/** Saving the admin Rates page clears this tag, so public pages show the new rates at once. */
export const FIRM_RATES_TAG = "firm-rates"

const READ_TIMEOUT_MS = 8_000

/**
 * Cashback rates by firm id, as saved on the admin Rates page. Firm pages and the True cost
 * calculator read these, so they always match /cashback. If the database can't be read in
 * time (for example during a build), the starting rates in config.ts are used instead.
 */
export async function publicFirmRates(): Promise<Record<string, FirmRate>> {
  "use cache"
  cacheLife("hours")
  cacheTag(FIRM_RATES_TAG)
  try {
    const rows = await withTimeout(readRates(), READ_TIMEOUT_MS)
    const saved = Object.fromEntries(rows.map((r) => [r.firm_id, { firstBp: r.first_bp, repeatBp: r.repeat_bp }]))
    return { ...defaultFirmRates, ...saved }
  } catch (error) {
    console.error("[cashback] public rates fell back to the starting rates", error)
    return { ...defaultFirmRates }
  }
}

async function readRates() {
  const sql = await db()
  return sql<{ firm_id: string; first_bp: number; repeat_bp: number }[]>`
    select firm_id, first_bp, repeat_bp from cb_firm_rates
  `
}

function withTimeout<T>(promise: Promise<T>, ms: number) {
  let timer: NodeJS.Timeout | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Reading rates timed out")), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

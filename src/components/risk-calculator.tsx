"use client"

import Link from "next/link"
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"

import { DiscordIcon } from "@/components/discord-icon"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { links } from "@/content/site"
import { haptic } from "@/lib/haptic"
import { formatUnits, formatUsd, sizeRisk, type StopMode } from "@/lib/risk"
import { cn } from "@/lib/utils"

const accountPills = [5_000, 10_000, 25_000, 50_000, 100_000, 200_000] as const
const riskPills = [0.25, 0.5, 1, 2] as const

const pill =
  "inline-flex min-h-11 shrink-0 items-center rounded-full border bg-background/60 px-3.5 text-sm font-medium tabular-nums text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

type FormState = {
  account: string
  risk: string
  daily: string
  maxDd: string
  entry: string
  stopPrice: string
  stopPct: string
  stopMode: StopMode
}

const defaults: FormState = {
  account: "50000",
  risk: "1",
  daily: "5",
  maxDd: "10",
  entry: "",
  stopPrice: "",
  stopPct: "",
  stopMode: "price",
}

function readNumber(value: string) {
  if (!value.trim()) return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function fromSearch(search: string): FormState {
  const q = new URLSearchParams(search)
  const mode = q.get("mode")
  return {
    account: q.get("account") ?? defaults.account,
    risk: q.get("risk") ?? defaults.risk,
    daily: q.get("daily") ?? defaults.daily,
    maxDd: q.get("dd") ?? defaults.maxDd,
    entry: q.get("entry") ?? "",
    stopPrice: q.get("sl") ?? "",
    stopPct: q.get("slpct") ?? "",
    stopMode: mode === "percent" ? "percent" : "price",
  }
}

function toSearch(state: FormState) {
  const q = new URLSearchParams()
  if (state.account !== defaults.account) q.set("account", state.account)
  if (state.risk !== defaults.risk) q.set("risk", state.risk)
  if (state.daily !== defaults.daily) q.set("daily", state.daily)
  if (state.maxDd !== defaults.maxDd) q.set("dd", state.maxDd)
  if (state.entry) q.set("entry", state.entry)
  if (state.stopMode === "percent") {
    q.set("mode", "percent")
    if (state.stopPct) q.set("slpct", state.stopPct)
  } else if (state.stopPrice) {
    q.set("sl", state.stopPrice)
  }
  const text = q.toString()
  return text ? `?${text}` : ""
}

function NumberField({
  id,
  label,
  value,
  onChange,
  suffix,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  suffix?: string
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <Input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 pr-10 text-base tabular-nums sm:text-sm"
        />
        {suffix ? (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
            {suffix}
          </span>
        ) : null}
      </div>
    </Field>
  )
}

const noSubscribe = () => () => {}

export function RiskCalculator() {
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "")
  const [draft, setDraft] = useState<FormState | null>(null)
  const state = draft ?? fromSearch(search)

  useEffect(() => {
    const next = `${window.location.pathname}${toSearch(state)}`
    window.history.replaceState(null, "", next)
  }, [state])

  const result = useMemo(() => {
    const account = readNumber(state.account)
    const riskPct = readNumber(state.risk)
    const dailyPct = readNumber(state.daily)
    const maxDdPct = readNumber(state.maxDd)
    if (account === null || riskPct === null || dailyPct === null || maxDdPct === null) return null
    return sizeRisk({
      account,
      riskPct,
      dailyPct,
      maxDdPct,
      entry: readNumber(state.entry),
      stopPrice: readNumber(state.stopPrice),
      stopPct: readNumber(state.stopPct),
      stopMode: state.stopMode,
    })
  }, [state])

  const set = (patch: Partial<FormState>) => setDraft((cur) => ({ ...(cur ?? fromSearch(search)), ...patch }))
  const riskPct = readNumber(state.risk)
  const dailyPct = readNumber(state.daily)
  const maxDdPct = readNumber(state.maxDd)

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="surface flex min-w-0 flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-medium">Account size</legend>
          <div className="flex flex-wrap gap-2">
            {accountPills.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={state.account === String(size)}
                onClick={() => {
                  haptic()
                  set({ account: String(size) })
                }}
                className={pill}
              >
                ${size / 1000}K
              </button>
            ))}
          </div>
          <div className="mt-3 max-w-xs">
            <NumberField id="account-custom" label="Custom account size" value={state.account} onChange={(account) => set({ account })} suffix="USD" />
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-medium">Risk per trade</legend>
          <div className="flex flex-wrap gap-2">
            {riskPills.map((risk) => (
              <button
                key={risk}
                type="button"
                aria-pressed={state.risk === String(risk)}
                onClick={() => {
                  haptic()
                  set({ risk: String(risk) })
                }}
                className={pill}
              >
                {risk}%
              </button>
            ))}
          </div>
          <div className="mt-3 max-w-xs">
            <NumberField id="risk-custom" label="Custom risk" value={state.risk} onChange={(risk) => set({ risk })} suffix="%" />
          </div>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField id="daily-loss" label="Daily loss limit" value={state.daily} onChange={(daily) => set({ daily })} suffix="%" />
          <NumberField id="max-dd" label="Max drawdown" value={state.maxDd} onChange={(maxDd) => set({ maxDd })} suffix="%" />
        </div>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-medium">Stop-loss</legend>
          <div role="group" aria-label="Stop-loss mode" className="mb-3 flex flex-wrap gap-2">
            {(
              [
                ["price", "Stop price"],
                ["percent", "Stop %"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={state.stopMode === mode}
                onClick={() => {
                  haptic()
                  set({ stopMode: mode })
                }}
                className={pill}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField id="entry-price" label="Entry price" value={state.entry} onChange={(entry) => set({ entry })} />
            {state.stopMode === "price" ? (
              <NumberField id="stop-price" label="Stop-loss price" value={state.stopPrice} onChange={(stopPrice) => set({ stopPrice })} />
            ) : (
              <NumberField id="stop-pct" label="Stop-loss %" value={state.stopPct} onChange={(stopPct) => set({ stopPct })} suffix="%" />
            )}
          </div>
        </fieldset>
      </div>

      <div className="grid min-w-0 gap-3 sm:grid-cols-2" aria-live="polite">
        <ResultCard label="Dollar risk per trade" value={result ? formatUsd(result.dollarRisk) : "—"} />
        <ResultCard
          label="Recommended position size"
          value={result?.notional != null ? formatUsd(result.notional) : "—"}
          hint={
            result?.units != null
              ? `${formatUnits(result.units)} units`
              : result?.notional != null
                ? "Add an entry price to see units."
                : "Enter a stop to size the position."
          }
        />
        <ResultCard
          label="Losses before daily limit"
          value={result?.lossesBeforeDaily != null ? String(result.lossesBeforeDaily) : "—"}
          hint={
            result?.lossesBeforeDaily != null && riskPct && dailyPct
              ? `${result.lossesBeforeDaily} losses at ${riskPct}% hits your ${dailyPct}% daily cap`
              : undefined
          }
        />
        <ResultCard
          label="Losses before max drawdown"
          value={result?.lossesBeforeMaxDd != null ? String(result.lossesBeforeMaxDd) : "—"}
          hint={
            result?.lossesBeforeMaxDd != null && riskPct && maxDdPct
              ? `${result.lossesBeforeMaxDd} losses at ${riskPct}% hits your ${maxDdPct}% max drawdown`
              : undefined
          }
        />
      </div>

      <div className="surface min-w-0 rounded-2xl p-4 sm:p-6">
        <h2 className="font-serif text-2xl">Quick R-multiple targets</h2>
        <dl className="mt-3 grid grid-cols-3 gap-2">
          {[
            ["1R", result?.r1],
            ["2R", result?.r2],
            ["3R", result?.r3],
          ].map(([label, value]) => (
            <div key={label} className="surface-inset min-w-0 rounded-xl p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="truncate text-lg font-bold tabular-nums sm:text-2xl">
                {typeof value === "number" ? formatUsd(value) : "—"}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <Link href="/compare" className="inline-flex min-h-11 items-center text-primary underline-offset-4 hover:underline">
          Compare prop firms
        </Link>
        <Link href="/deals" className="inline-flex min-h-11 items-center text-primary underline-offset-4 hover:underline">
          Deals
        </Link>
        <a
          href={links.discord}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline"
        >
          <DiscordIcon className="size-4 text-discord" />
          The Alpha Lab Discord
        </a>
      </p>
    </div>
  )
}

function ResultCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={cn("surface min-w-0 rounded-2xl p-4")}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground text-pretty">{hint}</p> : null}
    </div>
  )
}

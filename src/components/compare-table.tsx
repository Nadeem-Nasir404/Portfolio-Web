"use client"

import {
  ArrowUpRightIcon,
  CheckIcon,
  Columns3Icon,
  LayoutGridIcon,
  LinkIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TableIcon,
  XIcon,
} from "lucide-react"
import { LayoutGroup, motion, useReducedMotion } from "framer-motion"
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"

import { CopyCode } from "@/components/copy-code"
import { FirmLogo } from "@/components/firm-logo"
import { FindFirm } from "@/components/find-firm"
import { FirmDialog } from "@/components/firm-dialog"
import { FirmOffer } from "@/components/firm-offer"
import { Modal } from "@/components/modal"
import { Button } from "@/components/ui/button"
import {
  codeFor,
  filterDefs,
  matches,
  maxPicked,
  misses,
  parseView,
  planStyles,
  pricePresets,
  planPrice,
  plans,
  viewQuery,
  type FilterId,
  type Miss,
  type Mode,
  type Plan,
  type PlanStyle,
  type View,
} from "@/content/firm-plans"
import { best, checkedOn, firmRules, rows, sizes, type Cell, type RowId } from "@/content/firm-rules"
import { firms, liveOffer, type Firm } from "@/content/site"
import { haptic } from "@/lib/haptic"
import { cn } from "@/lib/utils"

type Option = { plan: Plan; firm: Firm }

const options: Option[] = plans.flatMap((plan) => {
  const firm = firms.find((f) => f.id === plan.firm)
  return firm ? [{ plan, firm }] : []
})

const rulesOf = (id: string) => firmRules.find((f) => f.id === id)!

const usd = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0 })}`

const percent = (v: number | null, zero = "None") => (v === null ? "Not published" : v === 0 ? zero : `${v}%`)

/** The numbers every view shows, in one order. */
const stats = [
  { id: "target", label: "Profit target", prefer: "low", text: (p: Plan) => percent(p.target) },
  { id: "daily", label: "Daily loss", prefer: "high", text: (p: Plan) => percent(p.daily) },
  { id: "drawdown", label: "Max drawdown", prefer: "high", text: (p: Plan) => percent(p.drawdown) },
  { id: "split", label: "Profit split", prefer: "high", text: (p: Plan) => percent(p.split) },
] as const

type StatId = (typeof stats)[number]["id"]
type SortId = StatId | "price"

/** Small print under a number: how it is measured. */
const hint = (p: Plan, id: StatId) =>
  id === "daily"
    ? p.daily && p.basis
      ? `${p.basis} based`
      : ""
    : id === "drawdown"
      ? (p.drawdownType ?? "")
      : id === "target"
        ? (p.targetNote ?? "")
        : ""

/** "No daily limit" beats every number when higher is better. */
const scoreOf = (p: Plan, id: StatId) => {
  const v = p[id]
  return id === "daily" && v === 0 ? Infinity : v
}

const modes: { id: Mode; label: string; icon: typeof TableIcon }[] = [
  { id: "table", label: "Table", icon: TableIcon },
  { id: "grid", label: "Grid", icon: LayoutGridIcon },
  { id: "side", label: "Side by side", icon: Columns3Icon },
]

const noSubscribe = () => () => {}

const ring = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

function ChipScroll({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [fade, setFade] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setFade(el.scrollWidth - el.clientWidth - el.scrollLeft > 8)
    update()
    el.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => {
      el.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [children])
  return (
    <div className="relative min-w-0 max-w-full">
      <div
        ref={ref}
        role="group"
        aria-label={label}
        className="relative flex max-w-full flex-wrap gap-2 overflow-x-auto pb-1 sm:flex-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {fade ? <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-background to-transparent" /> : null}
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        haptic()
        onClick()
      }}
      className={cn(
        "flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border px-4 text-sm transition-colors",
        ring,
        on
          ? "border-primary bg-primary text-primary-foreground"
          : "text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}

const OpenFirm = createContext<(id: string) => void>(() => {})

/** A firm's logo and name. Opens its full details. */
function FirmButton({ firm, sub, logoClass, noLogo, nameClass }: { firm: Firm; sub?: ReactNode; logoClass?: string; noLogo?: boolean; nameClass?: string }) {
  const open = useContext(OpenFirm)
  return (
    <button
      type="button"
      onClick={() => open(firm.id)}
      aria-haspopup="dialog"
      className={cn("flex min-h-11 items-center gap-2 rounded-lg text-left sm:gap-3", ring)}
    >
      {noLogo ? null : <FirmLogo firm={firm} className={logoClass} />}
      <span className="min-w-0">
        <span className={cn("block leading-5 font-medium underline-offset-4 hover:underline", nameClass)}>{firm.name}</span>
        {sub}
      </span>
    </button>
  )
}

/** The words shown under a firm name, so the button name can include them. */
function planCaption(plan: Plan, keepType: boolean) {
  if (!keepType && plan.type === "1-step" && /1-step/i.test(plan.name)) return plan.name
  return `${plan.name} · ${plan.type}`
}

/** Horizontal table with a hint and an edge fade while columns are still off-screen. */
function WideScroll({ children, watch }: { children: ReactNode; watch: unknown }) {
  const ref = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setMore(el.scrollWidth - el.clientWidth - el.scrollLeft > 8)
    update()
    el.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => {
      el.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [watch])

  return (
    <div>
      {more ? <p className="mb-2 text-sm font-medium text-muted-foreground">Swipe to see more</p> : null}
      <div className="relative">
        <div ref={ref} className="surface max-w-full overflow-x-auto rounded-2xl">
          {children}
        </div>
        {more ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-14 rounded-r-3xl bg-linear-to-l from-background via-background/80 to-transparent"
          />
        ) : null}
      </div>
    </div>
  )
}

const actionButton = cn(
  "flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors hover:border-primary/40",
  ring,
)

export function CompareTable() {
  // The link's own query is the starting view; the server renders the default.
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "")
  const [chosen, setChosen] = useState<View | null>(null)
  const [sort, setSort] = useState<SortId>("price")
  const [panel, setPanel] = useState<"filters" | "quiz" | null>(null)
  const [firmId, setFirmId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [shared, setShared] = useState<string | null>(null)
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)")
    const apply = () => setNarrow(media.matches)
    apply()
    media.addEventListener("change", apply)
    return () => media.removeEventListener("change", apply)
  }, [])
  const parsed = parseView(search)
  const view = chosen ?? (narrow && !search.includes("view=") ? { ...parsed, mode: "grid" as const } : parsed)
  const [firmQuery, setFirmQuery] = useState("")

  const change = (patch: Partial<View>) => {
    const next = { ...view, ...patch }
    setChosen(next)
    window.history.replaceState(null, "", viewQuery(next))
  }
  const toggle = (id: string) => {
    haptic()
    if (view.picked.includes(id)) change({ picked: view.picked.filter((x) => x !== id) })
    // A full set drops the oldest pick, so a new one always lands.
    else change({ picked: [...view.picked, id].slice(-maxPicked) })
  }

  // Time-limited offers are decided in the browser: a prerender must not read today's date.
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false)
  const offerOf = (firm: Firm) => (inBrowser ? liveOffer(firm) : null)
  const priceOf = ({ plan, firm }: Option) => planPrice(plan, view.size, true, offerOf(firm))
  const codeOf = ({ plan, firm }: Option) => codeFor(plan, offerOf(firm), firm.code)

  const priceFor = (o: Option) => priceOf(o)?.pay ?? null
  const firmHit = (o: Option) => !firmQuery.trim() || o.firm.name.toLowerCase().includes(firmQuery.trim().toLowerCase())
  const pool = options.filter((o) => firmHit(o) && matches(o.plan, view.filters, priceFor(o), view.max))
  const styleCount = (id: PlanStyle) => pool.filter((o) => o.plan.style === id).length
  const shown = view.styles.length ? pool.filter((o) => view.styles.includes(o.plan.style)) : pool
  // Unpublished values always go last.
  const rank = (o: Option) => {
    if (sort === "price") return priceOf(o)?.pay ?? Infinity
    const v = scoreOf(o.plan, sort)
    if (v === null) return Infinity
    return stats.find((s) => s.id === sort)!.prefer === "high" ? -v : v
  }
  const ranked = [...shown].sort((a, b) => {
    const [x, y] = [rank(a), rank(b)]
    if (x !== y) return x < y ? -1 : 1
    return a.firm.priority - b.firm.priority
  })

  const picked = view.picked.flatMap((id) => options.find((o) => o.plan.id === id) ?? [])
  const toggleStyle = (id: PlanStyle) => {
    const next = view.styles.includes(id) ? view.styles.filter((s) => s !== id) : [...view.styles, id]
    change({ styles: next })
  }
  const toggleFilter = (id: FilterId, value: string) => {
    const now = view.filters[id] ?? []
    const next = now.includes(value) ? now.filter((v) => v !== value) : [...now, value]
    const filters = { ...view.filters }
    if (next.length) filters[id] = next
    else delete filters[id]
    change({ filters })
  }
  const chips = [
    ...filterDefs.flatMap((def) =>
      (view.filters[def.id] ?? []).map((value) => ({
        key: `${def.id}-${value}`,
        label: `${def.label}: ${def.options.find(([id]) => id === value)?.[1] ?? value}`,
        remove: () => toggleFilter(def.id, value),
      })),
    ),
    ...(view.max !== null ? [{ key: "max", label: `Up to ${usd(view.max)}`, remove: () => change({ max: null }) }] : []),
    ...view.styles.map((id) => ({
      key: `style-${id}`,
      label: planStyles.find((s) => s.id === id)?.label ?? id,
      remove: () => toggleStyle(id),
    })),
  ]
  const activeFilters = chips.length
  const clearAll = () => change({ filters: {}, styles: [], max: null })
  const missLabel = (id: Miss) =>
    id === "price"
      ? `price over ${usd(view.max ?? 0)}`
      : id === "style"
        ? `style: ${view.styles.map((s) => planStyles.find((x) => x.id === s)?.label ?? s).join(" or ")}`
        : `${filterDefs.find((d) => d.id === id)!.label}: ${(view.filters[id] ?? [])
            .map((v) => filterDefs.find((d) => d.id === id)!.options.find(([o]) => o === v)?.[1] ?? v)
            .join(" or ")}`
  const drop = (id: Miss) => {
    if (id === "price") change({ max: null })
    else if (id === "style") change({ styles: [] })
    else {
      const filters = { ...view.filters }
      delete filters[id]
      change({ filters })
    }
  }
  // Nothing fits everything: show what misses only one choice, or two if no plan gets that close.
  const near = (() => {
    if (shown.length) return null
    const scored = options.map((o) => ({ o, m: misses(o.plan, view.filters, priceFor(o), view.max, view.styles) }))
    const fewest = Math.min(...scored.map((x) => x.m.length))
    if (fewest > 2) return null
    const list = scored
      .filter((x) => x.m.length === fewest)
      .sort((a, b) => (priceFor(a.o) ?? Infinity) - (priceFor(b.o) ?? Infinity) || a.o.firm.priority - b.o.firm.priority)
    const drops = [...new Set(list.flatMap((x) => x.m))].map((id) => ({ id, count: list.filter((x) => x.m.includes(id)).length }))
    return { fewest, list: list.slice(0, 12), total: list.length, drops }
  })()
  const copyText = async (url: string, id: string) => {
    haptic()
    try {
      await navigator.clipboard.writeText(url)
      setShared(id)
      setTimeout(() => setShared((cur) => (cur === id ? null : cur)), 2000)
    } catch {
      // The address bar already holds the same link when it is the current view.
    }
  }
  const copyLink = async () => {
    await copyText(`${window.location.origin}${window.location.pathname}${viewQuery(view)}`, "page")
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const sizeLabel = sizes.find((s) => s.id === view.size)!.label

  return (
    <OpenFirm.Provider value={setFirmId}>
    <div className="flex min-w-0 flex-col gap-8">
      <section aria-label="Controls" className="surface flex min-w-0 flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">Account size</span>
          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
            {sizes.map((size) => (
              <Chip key={size.id} on={view.size === size.id} onClick={() => change({ size: size.id })}>
                {size.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setPanel("filters")} className={cn(actionButton, activeFilters && "border-primary")}>
            <SlidersHorizontalIcon aria-hidden className="size-4" />
            Filters{activeFilters ? ` (${activeFilters})` : ""}
          </button>
          <button type="button" onClick={() => setPanel("quiz")} className={actionButton}>
            <SparklesIcon aria-hidden className="size-4" />
            Find my firm
          </button>
          <button type="button" onClick={copyLink} className={actionButton}>
            <LinkIcon aria-hidden className="size-4" />
            <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
          </button>
        </div>

        {chips.length ? (
          <ul aria-label="Active filters" className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c.key}>
                <button type="button" onClick={c.remove} aria-label={`Remove ${c.label}`} className={cn("flex min-h-9 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 text-xs", ring)}>
                  {c.label}
                  <XIcon aria-hidden className="size-3" />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clearAll} className={cn("min-h-9 rounded-full px-3 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground", ring)}>
                Clear all
              </button>
            </li>
          </ul>
        ) : null}

        <p className="max-w-2xl text-sm text-muted-foreground">
          Prices include each firm&apos;s discount. The list price is struck through. A tick means that discount was checked at checkout.
        </p>
      </section>

      <section aria-label="Quick presets" className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Start from</h2>
        <ChipScroll label="Start from">
          <Chip on={view.styles.length === 1 && view.styles[0] === "turbo" && sort === "price"} onClick={() => { setSort("price"); change({ styles: ["turbo"] }) }}>Cheapest Turbo</Chip>
          <Chip on={view.styles.length === 1 && view.styles[0] === "classic" && sort === "price"} onClick={() => { setSort("price"); change({ styles: ["classic"] }) }}>Cheapest Classic</Chip>
          <Chip on={view.styles.length === 1 && view.styles[0] === "nodaily"} onClick={() => change({ styles: ["nodaily"] })}>No daily limit</Chip>
          <Chip on={view.styles.length === 1 && view.styles[0] === "instant"} onClick={() => change({ styles: ["instant"] })}>Skip evaluation</Chip>
          <Chip on={view.filters.kyc?.length === 1 && view.filters.kyc[0] === "none"} onClick={() => change({ filters: { ...view.filters, kyc: ["none"] } })}>No KYC</Chip>
        </ChipScroll>
      </section>

      <section aria-label="Popular comparisons" className="hidden flex-col gap-3 sm:flex">
        <h2 className="text-sm font-medium">Popular comparisons</h2>
        <ChipScroll label="Popular comparisons">
          {(
            [
              ["turbo", "Turbo plans compared"],
              ["instant", "Instant plans compared"],
              ["classic", "Classic plans compared"],
              ["nodaily", "No daily limit plans"],
            ] as const
          ).map(([id, label]) => (
            <span key={id} className="flex shrink-0 items-center gap-1">
              <Chip on={view.mode === "table" && view.styles.length === 1 && view.styles[0] === id} onClick={() => change({ styles: [id], mode: "table" })}>
                {label}
              </Chip>
              <button
                type="button"
                aria-label={`Copy link for ${label}`}
                onClick={() => copyText(`${window.location.origin}/compare?view=table&style=${id}`, id)}
                className={cn("grid size-11 shrink-0 place-items-center rounded-full border", ring)}
              >
                <LinkIcon aria-hidden className="size-4" />
                <span className="sr-only">{shared === id ? "Link copied" : "Copy link"}</span>
              </button>
            </span>
          ))}
        </ChipScroll>
      </section>

      <section aria-label="Program style" className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold tracking-tight">Program style</h2>
        <ChipScroll label="Program style">
          {planStyles.map((s) => (
            <Chip key={s.id} on={view.styles.includes(s.id)} onClick={() => toggleStyle(s.id)}>
              {s.label}
              <span className={cn("font-mono text-xs", view.styles.includes(s.id) ? "text-primary-foreground/80" : "text-muted-foreground")}>{styleCount(s.id)}</span>
            </Chip>
          ))}
        </ChipScroll>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {shown.length} {shown.length === 1 ? "plan" : "plans"} at {sizeLabel}
        </p>
        <input
          value={firmQuery}
          onChange={(e) => setFirmQuery(e.target.value)}
          placeholder="Search firms"
          aria-label="Search firms"
          className="h-11 w-full rounded-full border bg-background px-4 text-sm sm:max-w-xs"
        />
        <div className="flex max-w-full min-w-0 flex-wrap gap-2 sm:flex-nowrap sm:overflow-x-auto">
          {modes.map(({ id, label, icon: Icon }) => (
            <Chip key={id} on={view.mode === id} onClick={() => change({ mode: id })}>
              <Icon className="size-4" aria-hidden />
              {label}
              {id === "side" ? ` (${picked.length})` : ""}
            </Chip>
          ))}
        </div>
      </div>

      {view.mode === "side" ? (
        <SideBySide
          picked={picked}
          priceOf={priceOf}
          codeOf={codeOf}
          remove={toggle}
          switchPlan={(fromId, toId) => {
            if (fromId === toId || view.picked.includes(toId)) return
            change({ picked: view.picked.map((id) => (id === fromId ? toId : id)) })
          }}
          browse={() => change({ mode: "table" })}
        />
      ) : ranked.length === 0 ? (
        <div className="flex flex-col gap-4">
          <div className="surface flex flex-col items-start gap-3 rounded-2xl p-5 sm:p-6">
            <p className="font-medium">No plan fits every choice.</p>
            {near ? (
              <>
                <p className="text-sm text-muted-foreground">
                  {near.total} {near.total === 1 ? "plan misses" : "plans miss"} only {near.fewest === 1 ? "one choice" : "two choices"}. Drop one to see {near.total === 1 ? "it" : "them"} in the list:
                </p>
                <div className="flex flex-wrap gap-2">
                  {near.drops.map((d) => (
                    <Button key={d.id} variant="outline" className="min-h-11" onClick={() => drop(d.id)}>
                      Drop {d.id === "price" ? "the price cap" : missLabel(d.id)} ({d.count})
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">The choices clash. Remove a few and try again.</p>
            )}
            <Button variant="ghost" className="min-h-11" onClick={clearAll}>
              Clear all filters
            </Button>
          </div>
          {near ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {near.list.map(({ o, m }) => (
                <li key={o.plan.id} className="surface flex items-start gap-3 rounded-2xl p-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <FirmButton
                      firm={o.firm}
                      sub={<span className="block text-xs font-normal text-muted-foreground">{planCaption(o.plan, true)}</span>}
                    />
                    <Price price={priceOf(o)} code={codeOf(o)} />
                    <p className="text-xs text-chart-4">Misses: {m.map(missLabel).join("; ")}</p>
                  </div>
                  <PickButton on={view.picked.includes(o.plan.id)} label={`${o.firm.name} ${o.plan.name}`} onClick={() => toggle(o.plan.id)} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : view.mode === "grid" ? (
        <Grid list={ranked} view={view} priceOf={priceOf} codeOf={codeOf} toggle={toggle} sort={sort} setSort={setSort} />
      ) : (
        <Table list={ranked} view={view} priceOf={priceOf} codeOf={codeOf} toggle={toggle} sort={sort} setSort={setSort} />
      )}

      {view.mode !== "side" && picked.length > 1 ? (
        <Button
          size="lg"
          className="sticky bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-20 min-h-12 self-center rounded-full px-6 shadow-lg md:bottom-6"
          onClick={() => {
            haptic(12)
            change({ mode: "side" })
          }}
        >
          Compare {picked.length} side by side
        </Button>
      ) : null}

      <Modal
        open={panel === "filters"}
        onClose={() => setPanel(null)}
        title="Filters"
        variant="sheet"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="min-h-12" onClick={clearAll} disabled={!activeFilters}>
              Clear all
            </Button>
            <Button className="min-h-12 flex-1" onClick={() => setPanel(null)}>
              {shown.length ? `Show ${shown.length} ${shown.length === 1 ? "plan" : "plans"}` : "Show closest plans"}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-6 p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">Pick several choices in one group to see plans that match any of them. Different groups all have to match.</p>
          {filterDefs.map((def) => (
            <fieldset key={def.id} className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium">{def.label}</legend>
              <div className="flex flex-wrap gap-2">
                {def.options.map(([id, label]) => (
                  <Chip key={id} on={view.filters[def.id]?.includes(id) ?? false} onClick={() => toggleFilter(def.id, id)}>
                    {label}
                  </Chip>
                ))}
              </div>
            </fieldset>
          ))}
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Highest price at {sizeLabel}</legend>
            <div className="flex flex-wrap gap-2">
              <Chip on={view.max === null} onClick={() => change({ max: null })}>
                Any
              </Chip>
              {pricePresets.map((v) => (
                <Chip key={v} on={view.max === v} onClick={() => change({ max: v })}>
                  {`Up to ${usd(v)}`}
                </Chip>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">Plans with no published price at this size are hidden while a price is set.</p>
          </fieldset>
        </div>
      </Modal>

      <FindFirm
        open={panel === "quiz"}
        onClose={() => setPanel(null)}
        onApply={(v) => {
          change({ size: v.size, max: v.max, filters: v.filters, styles: v.styles, mode: view.mode === "side" ? "table" : view.mode })
          setPanel(null)
        }}
      />
      <FirmDialog firmId={firmId} onClose={() => setFirmId(null)} onSwitch={setFirmId} />
    </div>
    </OpenFirm.Provider>
  )
}

type PriceOf = (o: Option) => ReturnType<typeof planPrice>
type ListProps = {
  list: Option[]
  view: View
  priceOf: PriceOf
  codeOf: (o: Option) => string | null
  toggle: (id: string) => void
  sort: SortId
  setSort: (id: SortId) => void
}

const sortable: { id: SortId; label: string }[] = [{ id: "price", label: "Price" }, ...stats]

function Price({ price, code, big, align = "start" }: { price: ReturnType<typeof planPrice>; code?: string | null; big?: boolean; align?: "start" | "end" }) {
  if (!price) return <span className="text-muted-foreground">Not published</span>
  const saved = Math.round((price.list - price.pay) * 100) / 100
  return (
    <span className="block">
      <span className={cn("block tabular-nums", big ? "text-3xl font-semibold tracking-tight" : "font-semibold")}>{usd(price.pay)}</span>
      {price.off ? (
        <span className={cn("mt-1 flex flex-col gap-1 text-xs font-normal text-muted-foreground", align === "end" ? "items-end" : "items-start")}>
          <span>
            <s>{usd(price.list)}</s> <span className="text-primary">{price.off}% off</span>
            {price.verified ? <CheckIcon aria-label="verified at checkout" className="ml-1 inline size-3 text-primary" /> : null}
          </span>
          {code && saved > 0 ? (
            <span className="w-fit rounded-full bg-primary/15 px-2 py-0.5 font-medium text-primary">
              Save {usd(saved)} with {code}
            </span>
          ) : null}
          {price.note ? <span>{price.note}</span> : null}
        </span>
      ) : null}
    </span>
  )
}

function PickButton({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${on ? "Remove" : "Add"} ${label} ${on ? "from" : "to"} side by side`}
      onClick={onClick}
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-full border transition-colors",
        ring,
        on ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40",
      )}
    >
      {on ? <CheckIcon aria-hidden className="size-4" /> : <PlusIcon aria-hidden className="size-4" />}
    </button>
  )
}

function Table({ list, view, priceOf, codeOf, toggle, sort, setSort }: ListProps) {
  return (
    <WideScroll watch={list.length}>
      <table className="w-full min-w-[46rem] table-fixed border-collapse text-sm tabular-nums">
        <caption className="sr-only">Prop firm plans. Select a column name to sort.</caption>
        <colgroup>
          <col className="w-36 sm:w-60" />
          {sortable.map((c) => (
            <col key={c.id} />
          ))}
          <col className="w-18" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-10 bg-background px-3 sm:px-4 py-3 text-left font-medium text-muted-foreground">
              Firm and plan
            </th>
            {sortable.map((c) => (
              <th key={c.id} scope="col" aria-sort={sort === c.id ? "other" : "none"} className="px-2 text-right">
                <button
                  type="button"
                  onClick={() => setSort(c.id)}
                  className={cn("min-h-11 font-medium", ring, sort === c.id ? "text-primary underline underline-offset-8" : "text-muted-foreground")}
                >
                  {c.label}
                </button>
              </th>
            ))}
            <th scope="col">
              <span className="sr-only">Side by side</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {list.map((o) => (
            <tr key={o.plan.id} className="border-t transition-colors hover:bg-primary/5 motion-safe:animate-[compare-row_0.28s_ease-out]">
              <th scope="row" className="sticky left-0 z-10 bg-background px-3 sm:px-4 py-3 text-left align-middle">
                <FirmButton
                  firm={o.firm}
                  logoClass="size-7 rounded-lg sm:size-10"
                  sub={
                    <span className="block text-xs font-normal text-muted-foreground">
                      {planCaption(o.plan, false)}
                    </span>
                  }
                />
              </th>
              <td className="px-2 py-3 text-right align-middle">
                <Price price={priceOf(o)} code={codeOf(o)} align="end" />
              </td>
              {stats.map((s) => (
                <td key={s.id} className="px-2 py-3 text-right align-middle">
                  <span className={cn("block", o.plan[s.id] === null && "text-muted-foreground")}>{s.text(o.plan)}</span>
                  <span className="block text-xs text-muted-foreground">{hint(o.plan, s.id)}</span>
                </td>
              ))}
              <td className="px-3 py-3 align-middle">
                <PickButton on={view.picked.includes(o.plan.id)} label={`${o.firm.name} ${o.plan.name}`} onClick={() => toggle(o.plan.id)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </WideScroll>
  )
}

/** A phone would scroll through all 36 cards, so show the first dozen. */
const gridFirst = 12
const gridFirstPhone = 6

function Grid({ list, view, priceOf, codeOf, toggle, sort, setSort }: ListProps) {
  const reduce = useReducedMotion()
  const [all, setAll] = useState(false)
  const shown = all ? list : list.slice(0, gridFirst)
  const phoneOnly = (i: number) => !all && i >= gridFirstPhone
  return (
    <div className="flex flex-col gap-4">
      <label className="flex items-center gap-2 self-end text-sm text-muted-foreground">
        Sort by
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortId)}
          className={cn("h-11 rounded-xl border bg-card px-3 text-base text-foreground sm:text-sm", ring)}
        >
          {sortable.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <LayoutGroup>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((o, i) => (
          <motion.li
            key={o.plan.id}
            layout={reduce ? false : true}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className={cn("surface surface-hover min-w-0 flex-col gap-4 rounded-2xl p-5", phoneOnly(i) ? "hidden sm:flex" : "flex")}
          >
            <div className="flex items-start gap-3">
              <h2 className="min-w-0 flex-1">
                <FirmButton
                  firm={o.firm}
                  sub={
                    <span className="block text-sm font-normal text-muted-foreground">
                      {planCaption(o.plan, true)}
                    </span>
                  }
                />
              </h2>
              <PickButton on={view.picked.includes(o.plan.id)} label={`${o.firm.name} ${o.plan.name}`} onClick={() => toggle(o.plan.id)} />
            </div>
            <Price price={priceOf(o)} code={codeOf(o)} big />
            <dl className="grid grid-cols-2 gap-2">
              {stats.map((s) => (
                <div key={s.id} className="surface-inset rounded-xl p-3">
                  <dt className="text-xs text-muted-foreground">{s.label}</dt>
                  <dd className={cn("font-medium tabular-nums", o.plan[s.id] === null && "text-sm text-muted-foreground")}>{s.text(o.plan)}</dd>
                  <dd className="text-xs text-muted-foreground">{hint(o.plan, s.id) || " "}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Trading fees:</span> {rulesOf(o.plan.firm).cells.fees?.text ?? "Not published"}
            </p>
            <Warnings firm={o.plan.firm} />
            <div className="mt-auto">
              <Start firm={o.firm} plan={o.plan} />
            </div>
          </motion.li>
        ))}
      </ul>
      </LayoutGroup>
      {list.length > gridFirstPhone && !all ? (
        <Button variant="outline" size="lg" className={cn("min-h-12 self-center", list.length <= gridFirst && "sm:hidden")} onClick={() => setAll(true)}>
          Show all {list.length} plans
        </Button>
      ) : null}
    </div>
  )
}

/** The two costliest traps up front, the rest on request. */
function Warnings({ firm }: { firm: string }) {
  const [first, second, ...rest] = rulesOf(firm).warn
  const item = (text: string) => <li key={text}>{text}</li>
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <ul className="flex list-disc flex-col gap-1 pl-4 marker:text-chart-4">{[first, second].filter(Boolean).map(item)}</ul>
      {rest.length ? (
        <details>
          <summary className={cn("inline-flex min-h-11 w-fit cursor-pointer items-center text-xs text-muted-foreground", ring)}>{rest.length} more</summary>
          <ul className="mt-1 flex list-disc flex-col gap-1 pl-4 marker:text-chart-4">{rest.map(item)}</ul>
        </details>
      ) : null}
    </div>
  )
}

function Start({ firm, plan }: { firm: Firm; plan: Plan }) {
  const offer = useSyncExternalStore(noSubscribe, () => liveOffer(firm), () => null)
  const code = codeFor(plan, offer, firm.code)
  return (
    <div className="flex flex-col items-stretch gap-2">
      <FirmOffer firm={firm} />
      {code ? <CopyCode code={code} className="w-full justify-between" /> : null}
      <Button asChild className="min-h-11">
        <a href={firm.referralUrl} target="_blank" rel="sponsored noopener noreferrer">
          Visit {firm.name}
          <ArrowUpRightIcon data-icon="inline-end" />
        </a>
      </Button>
    </div>
  )
}

/** Plan numbers come from the plan; these are the same for every plan of a firm. */
const firmRows = rows.filter((r) => !["price", "code", "target", "daily", "drawdown", "split"].includes(r.id))

function SideBySide({
  picked,
  priceOf,
  codeOf,
  remove,
  switchPlan,
  browse,
}: {
  picked: Option[]
  priceOf: PriceOf
  codeOf: (o: Option) => string | null
  remove: (id: string) => void
  switchPlan: (fromId: string, toId: string) => void
  browse: () => void
}) {
  const [onlyDiff, setOnlyDiff] = useState(false)
  if (!picked.length) {
    return (
      <div className="surface flex flex-col items-start gap-3 rounded-2xl p-4 sm:p-6">
        <p>Pick up to {maxPicked} plans with the + button, then come back here.</p>
        <Button className="min-h-11 w-full sm:w-auto" onClick={browse}>Choose plans</Button>
      </div>
    )
  }

  const differs = (values: unknown[]) => !onlyDiff || picked.length < 2 || new Set(values).size > 1
  const cellText = (o: Option, id: RowId) => (id === "price" ? undefined : rulesOf(o.plan.firm).cells[id])
  const pays = picked.map((o) => priceOf(o)?.pay)
  const cheapest = best(pays, "low")
  const code = picked.map((o) => rulesOf(o.plan.firm).cells.code)

  const cell = "border-t px-3 py-3 text-left align-top sm:px-4"
  const head = "sticky left-0 z-10 w-28 bg-background font-medium sm:w-48"
  const win = "rounded-md bg-primary/15 px-1.5 py-0.5 font-semibold text-primary"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Highlighted: best of the plans shown.</p>
        <Chip on={onlyDiff} onClick={() => setOnlyDiff((v) => !v)}>
          Only differences
        </Chip>
      </div>
      <div className="flex flex-col gap-3 md:hidden">
        <div className="grid gap-3">
          {picked.map(({ plan, firm }) => (
            <div key={plan.id} className="surface flex flex-col gap-3 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FirmLogo firm={firm} />
                  <div className="min-w-0">
                    <p className="font-semibold break-words">{firm.name}</p>
                    <p className="text-xs text-muted-foreground">{plan.name} · {plan.type}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(plan.id)}
                  aria-label={`Remove ${firm.name} ${plan.name}`}
                  className={cn("grid size-11 shrink-0 place-items-center rounded-full border", ring)}
                >
                  <XIcon aria-hidden className="size-4" />
                </button>
              </div>
              <label className="flex flex-col gap-1 text-sm">
                Plan
                <select
                  value={plan.id}
                  onChange={(event) => switchPlan(plan.id, event.target.value)}
                  className={cn("h-11 w-full min-w-0 rounded-xl border bg-background px-3", ring)}
                >
                  {options.filter((item) => item.firm.id === firm.id).map((item) => (
                    <option key={item.plan.id} value={item.plan.id}>
                      {item.plan.name} · {item.plan.type}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Firm
                <select
                  value={firm.id}
                  onChange={(event) => {
                    const next = options.find((item) => item.firm.id === event.target.value)
                    if (next) switchPlan(plan.id, next.plan.id)
                  }}
                  className={cn("h-11 w-full min-w-0 rounded-xl border bg-background px-3", ring)}
                >
                  {firms.filter((item) => options.some((option) => option.firm.id === item.id)).map((item) => (
                    <option key={item.id} value={item.id} disabled={picked.some((pick) => pick.firm.id === item.id && pick.firm.id !== firm.id)}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ))}
        </div>
        {differs(pays) ? (
          <MobileRule label="Price">
            {picked.map((o) => (
              <div key={o.plan.id} className="min-w-0">
                <p className="text-xs text-muted-foreground">{o.firm.name}</p>
                <span className={cn("inline-block", cheapest !== null && priceOf(o)?.pay === cheapest && win)}>
                  <Price price={priceOf(o)} code={codeOf(o)} />
                </span>
              </div>
            ))}
          </MobileRule>
        ) : null}
        {stats.map((s) => {
          if (!differs(picked.map((o) => `${s.text(o.plan)} ${hint(o.plan, s.id)}`))) return null
          const top = best(picked.map((o) => scoreOf(o.plan, s.id)), s.prefer)
          return (
            <MobileRule key={s.id} label={s.label}>
              {picked.map((o) => (
                <div key={o.plan.id} className="min-w-0">
                  <p className="text-xs text-muted-foreground">{o.firm.name}</p>
                  <p className={cn("w-fit", top !== null && scoreOf(o.plan, s.id) === top && win)}>{s.text(o.plan)}</p>
                  <p className="text-xs text-muted-foreground">{hint(o.plan, s.id)}</p>
                </div>
              ))}
            </MobileRule>
          )
        })}
        {differs(code.map((c) => c?.text)) ? (
          <MobileRule label="Discount">
            {picked.map((o, i) => (
              <div key={o.plan.id} className="min-w-0">
                <p className="text-xs text-muted-foreground">{o.firm.name}</p>
                <p className="break-words">{code[i]?.text ?? "Not published"}</p>
              </div>
            ))}
          </MobileRule>
        ) : null}
        {firmRows.map((row) => {
          const cells = picked.map((o) => cellText(o, row.id) ?? null)
          if (!differs(cells.map((c) => c?.text))) return null
          return (
            <MobileRule key={row.id} label={row.label}>
              {picked.map((o, i) => (
                <div key={o.plan.id} className="min-w-0">
                  <p className="text-xs text-muted-foreground">{o.firm.name}</p>
                  <p className="break-words">{cells[i]?.text ?? "Not published"}</p>
                </div>
              ))}
            </MobileRule>
          )
        })}
        <MobileRule label="Watch out">
          {picked.map(({ plan, firm }) => (
            <div key={plan.id} className="min-w-0">
              <p className="mb-1 text-xs text-muted-foreground">{firm.name}</p>
              <Warnings firm={plan.firm} />
            </div>
          ))}
        </MobileRule>
        <MobileRule label="Get started">
          {picked.map(({ plan, firm }) => (
            <div key={plan.id} className="min-w-0">
              <p className="mb-2 text-xs text-muted-foreground">{firm.name}</p>
              <Start firm={firm} plan={plan} />
            </div>
          ))}
        </MobileRule>
        <p className="text-xs text-muted-foreground">Checked on {checkedOn}. Rows below profit split are firm-wide rules.</p>
      </div>
      <div className="hidden md:block">
      <WideScroll watch={picked.map((o) => o.plan.id).join()}>
        <table className="w-full table-fixed border-collapse text-sm" style={{ minWidth: `${7 + picked.length * 11}rem` }}>
          <caption className="sr-only">Selected plans side by side</caption>
          <thead>
            <tr>
              <td className={head} />
              {picked.map(({ plan, firm }) => (
                <th key={plan.id} scope="col" className="px-3 py-4 text-left align-bottom sm:px-4">
                  <span className="flex items-start justify-between gap-2">
                    <FirmLogo firm={firm} />
                    <button
                      type="button"
                      onClick={() => remove(plan.id)}
                      aria-label={`Remove ${firm.name} ${plan.name}`}
                      className={cn("grid size-9 place-items-center rounded-full border hover:border-primary/40", ring)}
                    >
                      <XIcon aria-hidden className="size-4" />
                    </button>
                  </span>
                  <span className="mt-2 block">
                    <FirmButton firm={firm} noLogo nameClass="text-lg font-semibold break-words sm:text-xl" />
                  </span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {plan.name} · {plan.type}
                  </span>
                  <span className="mt-1 block text-[11px] font-normal text-muted-foreground">Checked on {checkedOn}</span>
                  <span className="mt-2 flex flex-wrap gap-1">
                    {options
                      .filter((s) => s.firm.id === firm.id)
                      .map((sib) => {
                        const siblings = options.filter((s) => s.firm.id === firm.id && s.plan.style === sib.plan.style)
                        const style = planStyles.find((s) => s.id === sib.plan.style)?.label ?? sib.plan.name
                        const label = siblings.length > 1 ? sib.plan.name : style
                        const on = sib.plan.id === plan.id
                        return (
                          <button
                            key={sib.plan.id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => switchPlan(plan.id, sib.plan.id)}
                            className={cn(
                              "min-h-11 rounded-full border px-3 text-xs",
                              ring,
                              on ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:border-primary/40",
                            )}
                          >
                            {label}
                          </button>
                        )
                      })}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th colSpan={picked.length + 1} className="bg-muted/50 px-3 py-2 text-left text-xs font-semibold tracking-wide uppercase">
                What it costs
              </th>
            </tr>
            {differs(pays) ? (
              <tr>
                <th scope="row" className={cn(cell, head)}>
                  Price
                </th>
                {picked.map((o) => (
                  <td key={o.plan.id} className={cell}>
                    <span className={cn("inline-block", cheapest !== null && priceOf(o)?.pay === cheapest && win)}>
                      <Price price={priceOf(o)} code={codeOf(o)} />
                    </span>
                  </td>
                ))}
              </tr>
            ) : null}
            {stats.map((s) => {
              const group = s.id === "target" ? "Getting funded" : s.id === "daily" ? "Loss rules" : s.id === "split" ? "Getting paid" : null
              if (!differs(picked.map((o) => `${s.text(o.plan)} ${hint(o.plan, s.id)}`))) return group ? (
                <tr key={`${s.id}-group`}>
                  <th colSpan={picked.length + 1} className="bg-muted/50 px-3 py-2 text-left text-xs font-semibold tracking-wide uppercase">{group}</th>
                </tr>
              ) : null
              const top = best(
                picked.map((o) => scoreOf(o.plan, s.id)),
                s.prefer,
              )
              return (
                <>
                {group ? (
                  <tr key={`${s.id}-group`}>
                    <th colSpan={picked.length + 1} className="bg-muted/50 px-3 py-2 text-left text-xs font-semibold tracking-wide uppercase">{group}</th>
                  </tr>
                ) : null}
                <tr key={s.id}>
                  <th scope="row" className={cn(cell, head)}>
                    {s.label}
                  </th>
                  {picked.map((o) => (
                    <td key={o.plan.id} className={cell}>
                      <span className={cn(top !== null && scoreOf(o.plan, s.id) === top && win)}>{s.text(o.plan)}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{hint(o.plan, s.id)}</span>
                    </td>
                  ))}
                </tr>
                </>
              )
            })}
            {differs(code.map((c) => c?.text)) ? (
              <FirmRow label="Discount" picked={picked} cells={code} cell={cell} head={head} />
            ) : null}
            <tr>
              <th colSpan={picked.length + 1} className="bg-muted/50 px-3 py-2 text-left text-xs font-semibold tracking-wide uppercase">
                How you can trade
              </th>
            </tr>
            {firmRows.map((row) => {
              const cells = picked.map((o) => cellText(o, row.id) ?? null)
              if (!differs(cells.map((c) => c?.text))) return null
              return <FirmRow key={row.id} label={row.label} picked={picked} cells={cells} cell={cell} head={head} prefer={"prefer" in row ? row.prefer : undefined} />
            })}
            <tr>
              <th scope="row" className={cn(cell, head)}>
                Watch out
              </th>
              {picked.map(({ plan }) => (
                <td key={plan.id} className={cell}>
                  <Warnings firm={plan.firm} />
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={cn(cell, head)}>
                Source
              </th>
              {picked.map(({ plan }) => (
                <td key={plan.id} className={cell}>
                  <SourceLink href={plan.source} />
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={cn(cell, head)}>
                Get started
              </th>
              {picked.map(({ plan, firm }) => (
                <td key={plan.id} className={cell}>
                  <Start firm={firm} plan={plan} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </WideScroll>
      </div>
      <p className="hidden text-xs text-muted-foreground md:block">
        Rows below profit split are firm-wide rules, read for each firm&apos;s main plan. Check the plan you buy.
      </p>
    </div>
  )
}

function MobileRule({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="surface flex flex-col gap-3 rounded-2xl p-4">
      <h3 className="text-sm font-semibold">{label}</h3>
      <div className="grid gap-3">{children}</div>
    </section>
  )
}

function FirmRow({ label, picked, cells, cell, head, prefer }: { label: string; picked: Option[]; cells: Cell[]; cell: string; head: string; prefer?: "low" | "high" }) {
  const top = prefer ? best(cells.map((item) => item?.value), prefer) : null
  return (
    <tr>
      <th scope="row" className={cn(cell, head)}>
        {label}
      </th>
      {picked.map(({ plan }, i) => {
        const value = cells[i]
        const bold = top !== null && top !== undefined && value?.value === top
        return (
          <td key={plan.id} className={cell}>
            {value ? (
              <>
                <span className={cn(bold && "font-bold")}>{value.text}</span>
                {value.tag === "conflict" ? <span className="mt-1 block text-xs text-chart-4">Official pages differ</span> : null}
                {value.source ? <SourceLink href={value.source} /> : null}
              </>
            ) : (
              <span className="text-muted-foreground">Not published</span>
            )}
          </td>
        )
      })}
    </tr>
  )
}

function SourceLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="-mb-1 block w-fit py-2 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
    >
      Source
    </a>
  )
}

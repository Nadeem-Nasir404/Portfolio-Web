"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { CheckIcon, PlusIcon, SearchIcon } from "lucide-react"
import { useId, useMemo, useRef, useState } from "react"

import { FirmLogo } from "@/components/firm-logo"
import { firms } from "@/content/site"
import { cn } from "@/lib/utils"

const OTHER = "__other__"

const choices = [...firms]
  .sort((a, b) => a.priority - b.priority)
  .map((f) => ({ id: f.id, name: f.name, logo: f.logo }))

/**
 * Pick a partner firm from logo tiles, or choose Other and type the name.
 * Submits the firm name in a hidden input called `firm`.
 */
export function FirmPicker({
  error,
  defaultValue,
  collapseOnPick = false,
  onChange,
}: {
  error?: string
  defaultValue?: string | null
  /** After a known firm is picked, fold the grid down to that firm with a "Change" button. */
  collapseOnPick?: boolean
  onChange?: (name: string) => void
}) {
  const initial = defaultValue
    ? (choices.find((f) => f.name.toLowerCase() === defaultValue.toLowerCase())?.id ?? OTHER)
    : null
  const [selected, setSelected] = useState<string | null>(initial)
  const [other, setOther] = useState(initial === OTHER ? (defaultValue ?? "") : "")
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(!(collapseOnPick && initial && initial !== OTHER))
  const otherRef = useRef<HTMLInputElement>(null)
  const reduce = useReducedMotion()
  const labelId = useId()

  const q = query.trim().toLowerCase()
  const shown = useMemo(() => (q ? choices.filter((f) => f.name.toLowerCase().includes(q)) : choices), [q])
  const value = selected === OTHER ? other.trim() : (choices.find((f) => f.id === selected)?.name ?? "")

  function choose(id: string) {
    setSelected(id)
    if (id === OTHER) window.setTimeout(() => otherRef.current?.focus(), 50)
    else {
      onChange?.(choices.find((f) => f.id === id)?.name ?? "")
      if (collapseOnPick) setOpen(false)
    }
  }

  const picked = choices.find((f) => f.id === selected)
  if (!open && picked) {
    return (
      <div className="flex flex-col gap-1.5" data-invalid={error ? "true" : undefined}>
        <span className="text-sm font-medium">Firm</span>
        <input type="hidden" name="firm" value={picked.name} />
        <div className="flex items-center gap-3 rounded-xl border border-primary/50 bg-primary/10 p-2.5 shadow-[0_0_24px_-10px] shadow-primary/70">
          <FirmLogo firm={picked} className="size-10 rounded-lg ring-1 ring-white/10" />
          <span className="min-w-0 flex-1 truncate font-medium">{picked.name}</span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="min-h-9 rounded-lg px-3 text-sm text-primary transition-colors hover:bg-primary/10"
          >
            Change
          </button>
        </div>
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3" data-invalid={error ? "true" : undefined}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <span id={labelId} className="text-sm font-medium">
          Firm
        </span>
        <label className="relative w-full sm:w-56">
          <span className="sr-only">Search firms</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search firms"
            className="h-10 w-full rounded-lg border border-input bg-transparent pr-3 pl-9 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm"
          />
        </label>
      </div>

      <input type="hidden" name="firm" value={value} />

      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {[...shown, { id: OTHER, name: "Other firm", logo: null }].map((f) => {
            const active = selected === f.id
            const isOther = f.id === OTHER
            return (
              <motion.button
                key={f.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.94 }}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => choose(f.id)}
                className={cn(
                  "group relative flex min-h-16 items-center gap-3 rounded-xl border p-2.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "border-primary/70 bg-primary/10 shadow-[0_0_24px_-6px_var(--primary)]"
                    : "border-border bg-card/40 hover:border-primary/40 hover:bg-primary/5",
                  isOther && !active && "border-dashed",
                )}
              >
                {isOther ? (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-primary/40 text-primary">
                    <PlusIcon className="size-5" aria-hidden />
                  </span>
                ) : (
                  <FirmLogo firm={f} className="size-10 rounded-lg ring-1 ring-white/10" />
                )}
                <span className="min-w-0 flex-1 text-sm leading-tight font-medium text-pretty [overflow-wrap:anywhere]">
                  {f.name}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-200",
                    active ? "scale-100 opacity-100" : "scale-50 opacity-0",
                  )}
                >
                  <CheckIcon className="size-3.5" />
                </span>
              </motion.button>
            )
          })}
        </AnimatePresence>
      </div>
      {shown.length === 0 ? (
        <p className="text-xs text-muted-foreground">No partner firm matches. Pick Other firm and type it.</p>
      ) : null}

      <AnimatePresence initial={false}>
        {selected === OTHER ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? undefined : { opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <label className="flex flex-col gap-1.5 pt-1">
              <span className="text-sm font-medium">Firm name</span>
              <input
                ref={otherRef}
                value={other}
                onChange={(e) => {
                  setOther(e.target.value)
                  onChange?.(e.target.value.trim())
                }}
                maxLength={80}
                autoComplete="off"
                placeholder="Type the firm's name"
                className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}

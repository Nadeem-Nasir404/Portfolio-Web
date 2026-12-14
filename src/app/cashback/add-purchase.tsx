"use client"

import { PencilLineIcon, ScanTextIcon } from "lucide-react"
import { useState } from "react"

import { cn } from "@/lib/utils"

import { ManualForm, type Favorite } from "./manual-form"
import { SubmitForm } from "./submit-form"

const tabs = [
  { id: "manual", label: "Enter details", icon: PencilLineIcon },
  { id: "scan", label: "Scan receipts", icon: ScanTextIcon },
] as const

/** Two ways to add purchases: type the details (default), or drop receipts and let AI read them. */
export function AddPurchase({
  buyerId,
  mode,
  favorites,
}: {
  buyerId: string
  mode: "blob" | "local"
  favorites: Favorite[]
}) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("manual")
  return (
    <div className="flex flex-col gap-5">
      <div
        role="tablist"
        aria-label="How to add a purchase"
        className="grid grid-cols-2 gap-1 rounded-xl border bg-muted/30 p-1"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              "flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-all",
              tab === id
                ? "bg-background text-foreground shadow-sm ring-1 ring-primary/30"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className={cn("size-4", tab === id && "text-primary")} aria-hidden />
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {tab === "manual" ? (
          <ManualForm buyerId={buyerId} mode={mode} favorites={favorites} />
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              Drop one or more receipts. We read the firm, size, price and order ID, and you check them before sending.
            </p>
            <SubmitForm buyerId={buyerId} mode={mode} />
          </div>
        )}
      </div>
    </div>
  )
}

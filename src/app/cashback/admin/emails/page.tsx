import { Suspense } from "react"
import Link from "next/link"

import { listDealEmails } from "@/lib/cashback/data"

import { requireAdminPage } from "../load"

export default function EmailsPage() {
  return (
    <Suspense>
      <Emails />
    </Suspense>
  )
}

async function Emails() {
  await requireAdminPage()
  const rows = await listDealEmails()
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">
          Deal emails <span className="font-mono text-sm font-normal text-muted-foreground">{rows.length}</span>
        </h2>
        <Link href="/cashback/admin/emails/export" className="inline-flex min-h-11 items-center text-sm text-primary underline-offset-4 hover:underline">
          Export CSV
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No emails yet.</p>
      ) : (
        <ul className="divide-y rounded-2xl border">
          {rows.map((row) => (
            <li key={row.email} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span>{row.email}</span>
              <span className="text-xs text-muted-foreground">{row.created_at.toISOString().slice(0, 10)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

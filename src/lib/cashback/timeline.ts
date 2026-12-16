export type TimelineState = "done" | "current" | "upcoming" | "rejected"

export type TimelineStep = {
  id: string
  label: string
  state: TimelineState
  at: string | null
  detail: string | null
}

export function accountTimeline(buyer: {
  status: "pending" | "active" | "disabled"
  createdAt: string
  approvedAt: string | null
}): TimelineStep[] {
  const approved = buyer.status === "active"
  const disabled = buyer.status === "disabled"
  return [
    {
      id: "account-created",
      label: "Account pending",
      state: approved || disabled ? "done" : "current",
      at: buyer.createdAt,
      detail: null,
    },
    {
      id: "account-approved",
      label: disabled ? "Account turned off" : "Account approved",
      state: approved ? "done" : disabled ? "rejected" : "upcoming",
      at: approved ? buyer.approvedAt : null,
      detail: disabled ? "This account is turned off. Contact Nad." : null,
    },
  ]
}

export function purchaseTimeline(entry: {
  createdAt: string
  status: "pending" | "approved" | "rejected"
  reviewedAt: string | null
  paidAt: string | null
  rejectReason: string | null
}): TimelineStep[] {
  const reviewed = entry.status !== "pending"
  const approved = entry.status === "approved"
  const rejected = entry.status === "rejected"
  const paid = Boolean(entry.paidAt)
  return [
    {
      id: "submitted",
      label: "Receipt submitted",
      state: "done",
      at: entry.createdAt,
      detail: null,
    },
    {
      id: "review",
      label: "In review",
      state: reviewed ? "done" : "current",
      at: reviewed ? null : entry.createdAt,
      detail: null,
    },
    {
      id: "decision",
      label: rejected ? "Rejected" : "Approved",
      state: rejected ? "rejected" : approved ? "done" : "upcoming",
      at: reviewed ? entry.reviewedAt : null,
      detail: rejected ? entry.rejectReason : null,
    },
    {
      id: "paid",
      label: "Paid",
      state: paid ? "done" : approved ? "current" : "upcoming",
      at: entry.paidAt,
      detail: null,
    },
  ]
}

export type StopMode = "price" | "percent"

export type RiskInputs = {
  account: number
  riskPct: number
  dailyPct: number
  maxDdPct: number
  entry: number | null
  stopPrice: number | null
  stopPct: number | null
  stopMode: StopMode
}

export type RiskResult = {
  dollarRisk: number
  stopDistancePct: number | null
  notional: number | null
  units: number | null
  lossesBeforeDaily: number | null
  lossesBeforeMaxDd: number | null
  r1: number
  r2: number
  r3: number
}

const positive = (value: number | null | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0

export function stopDistancePct(inputs: Pick<RiskInputs, "entry" | "stopPrice" | "stopPct" | "stopMode">) {
  if (inputs.stopMode === "percent") {
    return positive(inputs.stopPct) ? inputs.stopPct : null
  }
  if (!positive(inputs.entry) || !positive(inputs.stopPrice) || inputs.entry === inputs.stopPrice) return null
  return (Math.abs(inputs.entry - inputs.stopPrice) / inputs.entry) * 100
}

/** How many full losing trades fit before the cap is reached or crossed. */
export function lossesBeforeCap(capPct: number, riskPct: number) {
  if (!positive(capPct) || !positive(riskPct)) return null
  return Math.ceil(capPct / riskPct - 1e-9)
}

export function sizeRisk(inputs: RiskInputs): RiskResult | null {
  if (!positive(inputs.account) || !positive(inputs.riskPct)) return null
  const dollarRisk = (inputs.account * inputs.riskPct) / 100
  const distance = stopDistancePct(inputs)
  const notional = distance ? dollarRisk / (distance / 100) : null
  const units = notional !== null && positive(inputs.entry) ? notional / inputs.entry : null
  return {
    dollarRisk,
    stopDistancePct: distance,
    notional,
    units,
    lossesBeforeDaily: lossesBeforeCap(inputs.dailyPct, inputs.riskPct),
    lossesBeforeMaxDd: lossesBeforeCap(inputs.maxDdPct, inputs.riskPct),
    r1: dollarRisk,
    r2: dollarRisk * 2,
    r3: dollarRisk * 3,
  }
}

export function formatUsd(value: number, digits = 2) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: value % 1 ? Math.min(digits, 2) : 0,
    maximumFractionDigits: digits,
  })}`
}

export function formatUnits(value: number) {
  const digits = value >= 100 ? 2 : value >= 1 ? 4 : 6
  return value.toLocaleString("en-US", { maximumFractionDigits: digits })
}

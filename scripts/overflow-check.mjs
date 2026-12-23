import { chromium } from "playwright"

const base = process.env.OVERFLOW_BASE_URL ?? "http://127.0.0.1:3000"
const routes = [
  "/",
  "/deals",
  "/firms/vanta",
  "/firms/goat",
  "/compare",
  "/compare?view=side",
  "/compare/goat-vs-vanta",
  "/cost",
  "/changes",
  "/cashback",
  "/about",
  "/contact",
]
const widths = [320, 360, 375, 390, 430, 1440]
const themes = ["light", "dark"]

const browser = await chromium.launch({
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
})

const failures = []
let checked = 0

for (const theme of themes) {
  const context = await browser.newContext({
    colorScheme: theme,
    viewport: { width: 1440, height: 900 },
  })
  await context.addInitScript((value) => {
    localStorage.setItem("nadxbt-theme-v3", value)
  }, theme)
  const page = await context.newPage()

  for (const route of routes) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: width >= 1440 ? 900 : 844 })
      const response = await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded", timeout: 60_000 })
      if (!response || response.status() >= 400) {
        failures.push({ theme, route, width, reason: `HTTP ${response?.status() ?? "none"}` })
        continue
      }
      await page.waitForSelector("main", { timeout: 30_000 })
      await page.evaluate((value) => {
        document.documentElement.classList.toggle("dark", value === "dark")
        document.documentElement.style.colorScheme = value
      }, theme)
      await page.waitForTimeout(400)
      const result = await page.evaluate(() => {
        const vw = window.innerWidth
        const clipped = []
        for (const el of document.querySelectorAll("main button, main a, main h1, main h2, main p, main td, main th, main label, header a, header button")) {
          const style = getComputedStyle(el)
          if (style.display === "none" || style.visibility === "hidden") continue
          if (el.closest(".bands") || el.closest("[aria-hidden='true']")) continue
          const rect = el.getBoundingClientRect()
          if (rect.width < 2 || rect.height < 2) continue
          const text = (el.textContent || "").trim()
          if (!text) continue
          const overflowHidden = ["hidden", "clip"].includes(style.overflowX) || style.textOverflow === "ellipsis"
          if (overflowHidden && el.scrollWidth > el.clientWidth + 2 && !el.className.toString().includes("truncate")) {
            clipped.push(`${el.tagName.toLowerCase()} "${text.slice(0, 40)}" clipped`)
          }
          if (rect.right > vw + 2 && rect.left < vw - 8 && !el.closest(".overflow-x-auto")) {
            clipped.push(`${el.tagName.toLowerCase()} "${text.slice(0, 40)}" sticks out`)
          }
        }
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: vw,
          bodyScroll: document.body.scrollWidth,
          clipped: clipped.slice(0, 8),
        }
      })
      checked += 1
      if (result.scrollWidth > result.innerWidth + 1 || result.bodyScroll > result.innerWidth + 1) {
        failures.push({
          theme,
          route,
          width,
          reason: `scrollWidth ${result.scrollWidth} / body ${result.bodyScroll} > innerWidth ${result.innerWidth}`,
        })
      }
      if (result.clipped.length) {
        failures.push({
          theme,
          route,
          width,
          reason: result.clipped.join("; "),
        })
      }
    }
  }
  await context.close()
}

await browser.close()

if (failures.length) {
  console.error(`Overflow check failed: ${failures.length} of ${checked} views`)
  for (const failure of failures) {
    console.error(`${failure.theme} ${failure.route} @ ${failure.width}px — ${failure.reason}`)
  }
  process.exit(1)
}

console.log(`Overflow check passed: ${checked} views across ${routes.length} routes, ${widths.length} widths, light and dark.`)

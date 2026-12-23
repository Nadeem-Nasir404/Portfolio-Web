import { chromium } from "playwright"

const base = process.env.OVERFLOW_BASE_URL ?? "http://127.0.0.1:3000"
const routes = [
  "/",
  "/deals",
  "/firms/vanta",
  "/compare",
  "/compare/goat-vs-vanta",
  "/cost",
  "/changes",
  "/cashback",
  "/about",
  "/contact",
]
const widths = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440]
const themes = ["light", "dark"]

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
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
      await page.setViewportSize({ width, height: 900 })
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
      await page.waitForTimeout(250)
      const result = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        bodyScroll: document.body.scrollWidth,
      }))
      checked += 1
      if (result.scrollWidth > result.innerWidth || result.bodyScroll > result.innerWidth) {
        failures.push({
          theme,
          route,
          width,
          reason: `scrollWidth ${result.scrollWidth} / body ${result.bodyScroll} > innerWidth ${result.innerWidth}`,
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

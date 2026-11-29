import { defineConfig, devices } from '@playwright/test'

// Smoke tests: play through the main flows of the built app in Chrome, Firefox and WebKit (Safari's engine).
// Chrome is the one already installed on the machine; Firefox and WebKit are Playwright's own builds
// (`npx playwright install firefox webkit`).
const size = { viewport: { width: 1300, height: 900 } }

// Screenshot tests (e2e/visual.spec.ts) compare screens with saved pictures, which only match on the
// machine they were taken on: fonts and drawing differ between systems. So they run only when asked
// (VISUAL=1), and the saved ones are taken on GitHub, in Playwright's Docker image (see README).
const visual = Boolean(process.env.VISUAL)

export default defineConfig({
  testDir: 'e2e',
  // Saved screenshots, per system: those from GitHub's Linux are kept in the repo; ones taken on a
  // computer (e.g. -darwin on a Mac) are only for comparing changes there, and git ignores them.
  snapshotPathTemplate: '{testDir}/screenshots/{arg}-{platform}{ext}',
  expect: {
    // Allow a few pixels of difference (anti-aliasing at the edges of shapes); anything bigger fails.
    toHaveScreenshot: { maxDiffPixelRatio: 0.001 },
  },
  timeout: 60_000,
  // One at a time: some tests open two tabs of the app and check how they affect each other.
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4790',
    // The service worker (offline copy) would serve the app's files itself, so tests couldn't see or block
    // its requests. Off by default; the offline app tests (e2e/offline.spec.ts) turn it on.
    serviceWorkers: 'block',
    // When a test fails, keep a screenshot and a step-by-step trace (open with `npx playwright show-trace`).
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    ...[
      { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome', ...size } },
      { name: 'firefox', use: { ...devices['Desktop Firefox'], ...size } },
      { name: 'webkit', use: { ...devices['Desktop Safari'], ...size } },
    ].map((p) => ({ ...p, testIgnore: 'visual.spec.ts' })),
    // Playwright's own Chromium, not the installed Chrome: it changes only with Playwright, so the
    // screenshots don't change whenever Chrome updates itself.
    ...(visual ? [{ name: 'visual', testMatch: 'visual.spec.ts', use: { ...devices['Desktop Chrome'], ...size } }] : []),
  ],
  // Always a fresh build, on a port of its own, so the tests never run against an old build.
  webServer: {
    command: 'npm run build && npx vite preview --port 4790 --strictPort',
    url: 'http://localhost:4790',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})

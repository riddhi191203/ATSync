import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
    testDir: "./e2e",
    timeout: 90_000,
    forbidOnly: Boolean(process.env.CI),
    use: { baseURL: "http://localhost:4173", trace: "retain-on-failure" },
    projects: [ { name: "chromium", use: { ...devices["Desktop Chrome"] } } ],
    webServer: [
        {
            command: "node tests/e2e/server.js",
            cwd: "../Backend",
            url: "http://localhost:5055/health",
            // The first run downloads a MongoDB binary.
            timeout: 300_000,
        },
        {
            command: "npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port 4173 --strictPort",
            url: "http://localhost:4173",
            env: { VITE_API_URL: "http://localhost:5055" },
            timeout: 120_000,
        },
    ],
})

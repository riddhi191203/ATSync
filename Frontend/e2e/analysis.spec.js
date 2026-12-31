import { readFile } from "node:fs/promises"
import { expect, test } from "@playwright/test"

test.beforeEach(async ({ context }) => {
    // Nothing outside this machine may be contacted, whatever the build points at.
    await context.route((url) => url.hostname !== "localhost", (route) => route.abort())
})

test("register, sign in, analyse a PDF resume and download the tailored one", async ({ page, context }) => {
    const email = `e2e-${Date.now()}@example.com`
    const password = "Str0ng!pass"

    // A real PDF with real text, so the upload is actually parsed.
    const printer = await context.newPage()
    await printer.setContent("<h1>Alex Example</h1><p>React and Node.js developer.</p>")
    const resume = await printer.pdf()
    await printer.close()

    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("E2E User")
    await page.getByLabel(/email/i).fill(email)
    await page.locator("input[autocomplete='new-password']").fill(password)
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.getByRole("button", { name: "Logout" }).click()
    await page.getByRole("link", { name: "Sign in" }).click()
    await page.getByLabel("Email Address").fill(email)
    await page.locator("#password").fill(password)
    await page.getByRole("button", { name: "Sign In" }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.getByPlaceholder("Paste job description here...").fill("React developer who knows Docker. AWS is a bonus.")
    await page.locator("input[type='file']").setInputFiles({ name: "resume.pdf", mimeType: "application/pdf", buffer: resume })
    await page.getByRole("button", { name: /Analyze Resume/ }).click()

    await expect(page.getByRole("heading", { name: "React Developer" })).toBeVisible()
    await expect(page.getByText("15 Questions")).toBeVisible()
    await expect(page.getByText("How this score is calculated")).toBeVisible()
    // One of two required items is quoted from the PDF; the invented AWS quote counts for nothing.
    await expect(page.getByText("1 of 2 shown")).toBeVisible()
    await expect(page.getByText("0 of 1 shown")).toBeVisible()

    const download = page.waitForEvent("download")
    await page.getByRole("button", { name: "Download Resume PDF" }).click()
    const pdf = await readFile(await (await download).path())
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")

    // Saved in the database: still there after a reload and in the history.
    await page.reload()
    await expect(page.getByRole("heading", { name: "React Developer" })).toBeVisible()
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Reports" }).click()
    await expect(page.getByText("React Developer")).toBeVisible()
})

import { readFile } from "node:fs/promises"
import { expect, test } from "@playwright/test"

const setPassword = async (page, value) => {
    await page.locator("#password").fill(value)
    await page.locator("#confirm").fill(value)
}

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
    await setPassword(page, password)
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.getByRole("button", { name: "Logout" }).click()
    await page.getByLabel("Email Address").fill(email)
    await page.locator("#password").fill(password)
    await page.getByRole("button", { name: "Sign In" }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.getByRole("link", { name: "Analyse a resume" }).click()
    await page.getByPlaceholder("Paste job description here...").fill("React developer who knows Docker. AWS is a bonus.")
    await page.locator("input[type='file']").setInputFiles({ name: "resume.pdf", mimeType: "application/pdf", buffer: resume })
    await page.getByRole("button", { name: "Analyse resume" }).click()

    await expect(page.getByRole("heading", { name: "React Developer" })).toBeVisible()
    await expect(page.getByText("How this score is calculated")).toBeVisible()
    // One of two required items is quoted from the PDF; the invented AWS quote counts for nothing.
    await expect(page.getByText("1 of 2 shown")).toBeVisible()
    await expect(page.getByText("0 of 1 shown")).toBeVisible()
    await page.getByRole("button", { name: "Questions", exact: true }).click()
    await expect(page.getByText("15 questions")).toBeVisible()
    await page.getByRole("button", { name: "Behavioural" }).click()
    await expect(page.getByRole("heading", { name: "Behavioural questions" })).toBeVisible()

    // Rewrites of the resume's own lines; the one that claims Docker is not shown.
    await page.getByRole("button", { name: /Resume tips/ }).click()
    await page.getByRole("button", { name: "Get suggestions" }).click()
    await expect(page.getByText("Developer building React and Node.js applications for [which users].")).toBeVisible()
    await expect(page.getByText("Developer skilled in React and Docker.")).toHaveCount(0)
    await expect(page.getByRole("region", { name: "Not shown in your resume" })).toContainText("Docker")
    await context.grantPermissions([ "clipboard-read", "clipboard-write" ])
    await page.getByRole("button", { name: "Copy suggestion" }).first().click()
    await expect(page.getByText("Copied", { exact: true })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("[which users]")
    await page.setViewportSize({ width: 360, height: 740 })
    // Fonts differ between machines, so the layout has to survive a much wider one.
    const wider = await page.addStyleTag({ content: "*:not(.material-symbols-outlined) { font-family: monospace !important }" })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
    await wider.evaluate((tag) => tag.remove())
    await page.setViewportSize({ width: 1280, height: 720 })

    const download = page.waitForEvent("download")
    await page.getByRole("button", { name: "Download Resume PDF" }).click()
    const pdf = await readFile(await (await download).path())
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")

    // Saved in the database: still there after a reload and in the history.
    await page.reload()
    await expect(page.getByRole("heading", { name: "React Developer" })).toBeVisible()
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Reports" }).click()
    await expect(page.getByText("React Developer")).toBeVisible()

    // Save the resume once, then analyse with it without uploading again.
    const nav = page.getByRole("navigation", { name: "Main" })
    await nav.getByRole("link", { name: "Resumes" }).click()
    await page.getByRole("button", { name: "Add resume" }).click()
    await page.getByLabel("Name").fill("Frontend roles")
    await page.getByLabel(/PDF file/).setInputFiles({ name: "resume.pdf", mimeType: "application/pdf", buffer: resume })
    await page.getByRole("button", { name: "Save resume" }).click()
    await expect(page.getByRole("heading", { name: "Frontend roles" })).toBeVisible()
    await expect(page.locator("pre")).toContainText("Alex Example")

    await nav.getByRole("link", { name: "Dashboard" }).click()
    await page.getByRole("link", { name: "Analyse a resume" }).click()
    await page.getByLabel("Use a saved resume").selectOption({ label: "Frontend roles" })
    await page.getByPlaceholder("Paste job description here...").fill("React developer who knows Docker.")
    await page.getByRole("button", { name: "Analyse resume" }).click()
    await expect(page.getByRole("heading", { name: "React Developer" })).toBeVisible()
    await expect(page.getByText("1 of 2 shown")).toBeVisible()

    await page.getByRole("button", { name: "Delete report" }).click()
    await page.getByRole("button", { name: "Yes, delete" }).click()
    await expect(page.getByRole("heading", { name: "All Reports" })).toBeVisible()
    await expect(page.getByText("Review details")).toHaveCount(1)

    await nav.getByRole("link", { name: "Resumes" }).click()
    await page.getByRole("button", { name: "Delete resume" }).click()
    await page.getByRole("button", { name: "Yes, delete" }).click()
    await expect(page.getByText("No saved resumes yet.")).toBeVisible()
})

test("track a job from a report through its stages", async ({ page }) => {
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Tracker User")
    await page.getByLabel(/email/i).fill(`track-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.getByRole("link", { name: "Analyse a resume" }).click()
    await page.getByPlaceholder("Paste job description here...").fill("React developer who knows Docker.")
    // With no PDF the fake AI titles the report "Resume was not read".
    await page.getByPlaceholder("Quick candidate summary...").fill("I have built React apps for two years.")
    await page.getByRole("button", { name: "Analyse resume" }).click()
    await expect(page.getByRole("heading", { name: "Resume was not read" })).toBeVisible()

    // The tracker is used on a phone as much as on a desktop.
    await page.setViewportSize({ width: 360, height: 740 })
    await page.getByRole("link", { name: "Track this job" }).click()
    await expect(page.getByLabel("Job title")).toHaveValue("Resume was not read")
    await page.getByLabel("Company").fill("Acme")
    await page.getByLabel("Follow up on").fill("2020-01-01")
    await page.getByRole("button", { name: "Save application" }).click()
    await expect(page.getByText("1 follow-up is due.")).toBeVisible()

    const stage = page.getByLabel("Stage for Resume was not read at Acme")
    for (const next of ["applied", "interview", "offer"]) {
        await stage.selectOption(next)
        await expect(stage).toHaveValue(next)
        await expect(stage).toBeEnabled()
    }
    await page.getByRole("button", { name: "Board" }).click()
    await expect(page.getByRole("region", { name: "Offer" }).getByText("Acme")).toBeVisible()
    await page.getByRole("button", { name: "Edit" }).click()
    await expect(page.getByText(/History: Saved .*Applied .*Interview .*Offer/)).toBeVisible()
    await page.getByRole("button", { name: "Cancel" }).click()

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)

    await page.getByRole("button", { name: "Delete" }).click()
    await page.getByRole("button", { name: "Yes, delete" }).click()
    await expect(page.getByText("No applications yet.")).toBeVisible()
})

test("skills, plan progress and the dashboard come from the user's own reports", async ({ page, context }) => {
    const printer = await context.newPage()
    await printer.setContent("<h1>Alex Example</h1><p>React and Node.js developer.</p>")
    const resume = await printer.pdf()
    await printer.close()

    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Skills User")
    await page.getByLabel(/email/i).fill(`skills-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByRole("region", { name: "Get started" })).toBeVisible()

    await page.getByRole("link", { name: "Analyse a resume" }).click()
    await page.getByPlaceholder("Paste job description here...").fill("React developer who knows Docker. AWS is a bonus.")
    await page.locator("input[type='file']").setInputFiles({ name: "resume.pdf", mimeType: "application/pdf", buffer: resume })
    await page.getByRole("button", { name: "Analyse resume" }).click()
    await expect(page.getByRole("heading", { name: "React Developer" })).toBeVisible()

    await page.getByRole("button", { name: "Roadmap", exact: true }).click()
    const saved = page.waitForResponse((response) => response.url().endsWith("/progress") && response.ok())
    await page.getByLabel("Day 1 done").check()
    await saved
    await expect(page.getByText("1 of 25 days done")).toBeVisible()
    await page.reload()
    await page.getByRole("button", { name: "Roadmap", exact: true }).click()
    await expect(page.getByLabel("Day 1 done")).toBeChecked()

    await page.setViewportSize({ width: 360, height: 740 })
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    await page.getByRole("button", { name: "Open menu" }).click()
    await page.getByRole("link", { name: "Skills" }).click()
    await expect(page.getByRole("region", { name: "Skill gaps" }).getByText("Docker")).toBeVisible()
    await page.getByRole("button", { name: "Add React" }).click()
    const mine = page.getByRole("region", { name: "My skills" })
    await expect(mine.getByText("From your resume")).toBeVisible()
    await page.getByLabel("Level for React").selectOption("advanced")
    await expect(page.getByLabel("Level for React")).toHaveValue("advanced")
    // Fonts differ between machines, so the layout has to survive a much wider one.
    await page.addStyleTag({ content: "*:not(.material-symbols-outlined) { font-family: monospace !important }" })
    expect(await overflow()).toBeLessThanOrEqual(0)

    await page.getByRole("button", { name: "Open menu" }).click()
    await page.getByRole("link", { name: "Dashboard" }).click()
    const overview = page.getByRole("region", { name: "Overview" })
    await expect(overview.getByText("Next on your plan: day 2")).toBeVisible()
    await expect(overview.getByRole("link", { name: /Skills listed/ })).toContainText("1")
    expect(await overflow()).toBeLessThanOrEqual(0)
})

test("practise interview answers and get feedback against the rubric", async ({ page }) => {
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Practice User")
    await page.getByLabel(/email/i).fill(`practice-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.setViewportSize({ width: 360, height: 740 })
    // Fonts differ between machines, so the layout has to survive a much wider one.
    const overflow = async () => {
        await page.addStyleTag({ content: "*:not(.material-symbols-outlined) { font-family: monospace !important }" })
        return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    }

    await page.getByRole("button", { name: "Open menu" }).click()
    await page.getByRole("link", { name: "Practice" }).click()
    await page.getByLabel("Role").fill("React Developer")
    await page.getByRole("button", { name: "Start practice" }).click()
    await expect(page.getByText("How your answers are scored")).toBeVisible()
    await expect(page.getByRole("button", { name: "Question 5" })).toBeVisible()

    await page.getByLabel("Your answer to question 1").fill("I virtualised a long list and cut the load time from six seconds to two.")
    await page.getByRole("button", { name: "Get feedback" }).first().click()
    await expect(page.getByText("75%", { exact: true })).toBeVisible()
    await expect(page.getByText("You wrote: “cut the load time”")).toBeVisible()
    expect(await overflow()).toBeLessThanOrEqual(0)

    // Still there after a reload, and summed up in the history.
    await page.reload()
    await expect(page.getByText("75%", { exact: true })).toBeVisible()
    await page.getByRole("link", { name: "All sessions" }).click()
    await expect(page.getByText("1 of 5 assessed, average 75%")).toBeVisible()
    expect(await overflow()).toBeLessThanOrEqual(0)

    // A report's questions can be practised too.
    await page.getByRole("button", { name: "Open menu" }).click()
    await page.getByRole("link", { name: "Dashboard" }).click()
    await page.getByRole("link", { name: "Analyse a resume" }).click()
    await page.getByPlaceholder("Paste job description here...").fill("React developer who knows Docker.")
    await page.getByPlaceholder("Quick candidate summary...").fill("I have built React apps for two years.")
    await page.getByRole("button", { name: "Analyse resume" }).click()
    await page.getByRole("button", { name: "Practise these questions" }).click()
    await expect(page.getByText("Technical question 1", { exact: true })).toBeVisible()
    const second = page.getByText("Behavioral question 2", { exact: true })
    for (let step = 0; step < 20 && !(await second.isVisible()); step++) await page.getByRole("button", { name: "Next" }).click()
    await expect(second).toBeVisible()
})

test("the Copilot answers from the user's own records", async ({ page }) => {
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Copilot User")
    await page.getByLabel(/email/i).fill(`copilot-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Applications" }).click()
    await page.getByRole("button", { name: "Add application" }).click()
    await page.getByLabel("Company").fill("Globex")
    await page.getByLabel("Job title").fill("React Engineer")
    await page.getByRole("button", { name: "Save application" }).click()
    await expect(page.getByRole("heading", { name: "React Engineer" })).toBeVisible()

    await page.setViewportSize({ width: 360, height: 740 })
    const overflow = async () => {
        await page.addStyleTag({ content: "*:not(.material-symbols-outlined) { font-family: monospace !important }" })
        return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    }
    await page.getByRole("button", { name: "Open menu" }).click()
    await page.getByRole("link", { name: "Copilot" }).click()
    await page.getByLabel("Your career goal").fill("Senior frontend developer")
    await page.getByRole("button", { name: "Save goal" }).click()
    await expect(page.getByText("Saved.", { exact: true })).toBeVisible()

    await page.getByRole("button", { name: "Which applications need a follow-up?" }).click()
    const chat = page.getByRole("region", { name: "Chat" })
    await expect(chat.getByText("Follow up with Globex this week.")).toBeVisible()
    await expect(chat.getByText("Write the follow-up email")).toBeVisible()
    await expect(chat.getByRole("link", { name: "React Engineer at Globex" })).toHaveAttribute("href", "/applications")

    await page.getByLabel("Your message").fill("Anything else?")
    await page.getByRole("button", { name: "Send" }).click()
    await expect(chat.getByText("Follow up with Globex this week.")).toHaveCount(2)

    await page.reload()
    await expect(chat.getByText("Anything else?")).toBeVisible()
    expect(await overflow()).toBeLessThanOrEqual(0)

    await page.getByRole("button", { name: "Delete" }).click()
    await page.getByRole("button", { name: "Yes, delete" }).click()
    await expect(page.getByText("None yet.")).toBeVisible()
})

test("show GitHub projects in a portfolio", async ({ page }) => {
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Portfolio User")
    await page.getByLabel(/email/i).fill(`portfolio-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.setViewportSize({ width: 360, height: 740 })
    await page.getByRole("button", { name: "Open menu" }).click()
    await page.getByRole("link", { name: "Portfolio" }).click()
    await page.getByLabel("GitHub username").fill("nobody-here")
    await page.getByRole("button", { name: "Show my repositories" }).click()
    await expect(page.getByText("GitHub has no user with that name.")).toBeVisible()
    await page.getByLabel("GitHub username").fill("sample-dev")
    await page.getByRole("button", { name: "Show my repositories" }).click()
    await expect(page.getByRole("link", { name: "booking-site" })).toBeVisible()
    // A script link typed into GitHub never becomes a link here.
    await expect(page.getByRole("link", { name: "Live link" })).toHaveCount(1)

    await page.getByRole("checkbox", { name: "Featured: notes" }).click()
    const featured = page.getByRole("region", { name: "Featured projects" })
    await expect(featured.getByText("To complete it, add a description")).toBeVisible()
    await featured.getByRole("button", { name: "Say what you did" }).click()
    await page.getByLabel("What you did on notes").fill("Wrote the offline sync.")
    await featured.getByRole("button", { name: "Save" }).click()
    await expect(featured.getByText("Wrote the offline sync.")).toBeVisible()

    await page.getByRole("button", { name: "Sync again" }).click()
    await expect(page.getByRole("button", { name: "Sync again" })).toBeEnabled()
    await page.reload()
    await expect(featured.getByText("Wrote the offline sync.")).toBeVisible()
    await page.addStyleTag({ content: "*:not(.material-symbols-outlined) { font-family: monospace !important }" })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)

    await page.getByRole("button", { name: "Disconnect" }).click()
    await page.getByRole("button", { name: "Yes, delete" }).click()
    await expect(page.getByLabel("GitHub username")).toBeVisible()
})

test("search remote jobs and save one to the tracker", async ({ page }) => {
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Jobs User")
    await page.getByLabel(/email/i).fill(`jobs-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.setViewportSize({ width: 360, height: 740 })
    await page.getByRole("button", { name: "Open menu" }).click()
    await page.getByRole("link", { name: "Jobs" }).click()

    const listings = page.getByRole("region", { name: "Listings" })
    await expect(listings.getByRole("heading", { name: "React Developer (Remote)" })).toBeVisible()
    await expect(listings.getByText("INR 1,000,000 – 1,500,000 (annual)")).toBeVisible()
    await expect(listings.getByText(/Posted .+ Source: Himalayas/)).toBeVisible()
    await expect(listings.getByRole("link", { name: /Apply on Himalayas/ })).toHaveAttribute("href", "https://himalayas.app/jobs/react?utm_source=api")
    await page.getByRole("button", { name: "Show more" }).click()
    await expect(listings.getByRole("heading", { name: "Data Engineer" })).toBeVisible()

    await page.getByRole("button", { name: "Save to tracker: React Developer (Remote)" }).click()
    await expect(listings.getByRole("link", { name: "In your tracker" })).toBeVisible()
    // Fonts differ between machines, so the layout has to survive a much wider one.
    await page.addStyleTag({ content: "*:not(.material-symbols-outlined) { font-family: monospace !important }" })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)

    // Still marked after a reload, and in the tracker with its source.
    await page.reload()
    await expect(listings.getByRole("link", { name: "In your tracker" })).toBeVisible()
    await listings.getByRole("link", { name: "In your tracker" }).click()
    await expect(page.getByRole("heading", { name: "React Developer (Remote)" })).toBeVisible()
    await expect(page.getByText(/From Himalayas\. Posted/)).toBeVisible()
})

test("delete an account and everything in it", async ({ page }) => {
    const email = `delete-${Date.now()}@example.com`
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Leaving User")
    await page.getByLabel(/email/i).fill(email)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    await page.setViewportSize({ width: 360, height: 740 })
    await page.getByRole("button", { name: "Open menu" }).click()
    await page.getByRole("link", { name: "Account", exact: true }).click()
    await expect(page.getByRole("main").getByText(email)).toBeVisible()

    const remove = page.getByRole("button", { name: "Delete my account" })
    await page.getByLabel("Your password").fill("not-my-password")
    await expect(remove).toBeDisabled()
    await page.getByLabel("I understand this cannot be undone").check()
    await remove.click()
    await expect(page.getByText("That password is not correct.")).toBeVisible()

    await page.getByLabel("Your password").fill("Str0ng!pass")
    await remove.click()
    await expect(page).toHaveURL(/\/login$/)

    await page.getByLabel("Email Address").fill(email)
    await page.locator("#password").fill("Str0ng!pass")
    await page.getByRole("button", { name: "Sign In" }).click()
    await expect(page.getByText("Invalid email or password")).toBeVisible()
})

test("switch theme, keep it, and get a page for a wrong address", async ({ page }) => {
    await page.goto("/")
    const html = page.locator("html")
    const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    await expect(html).not.toHaveAttribute("data-theme", "dark")
    expect(await background()).toBe("rgb(244, 241, 234)")

    await page.getByRole("button", { name: "Dark theme" }).click()
    await expect(html).toHaveAttribute("data-theme", "dark")
    await page.reload()
    await expect(html).toHaveAttribute("data-theme", "dark")
    expect(await background()).toBe("rgb(14, 14, 12)")

    await page.goto("/no-such-page")
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible()
    await page.getByRole("link", { name: "Go to the home page" }).click()
    await expect(page).toHaveURL(/localhost:4173\/$/)
    await expect(page.getByRole("heading", { name: "See what the job asks for, and what your resume proves." })).toBeVisible()
})

test("a report on a phone shows one score and every tab", async ({ page }) => {
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Phone User")
    await page.getByLabel(/email/i).fill(`phone-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()
    await page.getByRole("link", { name: "Analyse a resume" }).click()
    await page.getByPlaceholder("Paste job description here...").fill("React developer who knows Docker.")
    await page.getByPlaceholder("Quick candidate summary...").fill("I have built React apps for two years.")
    await page.getByRole("button", { name: "Analyse resume" }).click()

    await page.setViewportSize({ width: 360, height: 740 })
    await expect(page.getByRole("heading", { name: "Match score" })).toHaveCount(1)
    for (const tab of ["Overview", "Questions", "Roadmap", "Resume tips"]) {
        const box = await page.getByRole("button", { name: tab, exact: true }).boundingBox()
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(360)
    }

    // A report can be opened from the list with the keyboard alone.
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Reports" }).click()
    const card = page.getByRole("link", { name: /Review details/ })
    await card.focus()
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/\/interview\//)
})

test("the sidebar collapses, stays that way, and becomes a drawer on a phone", async ({ page }) => {
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Sidebar User")
    await page.getByLabel(/email/i).fill(`sidebar-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    const nav = page.getByRole("navigation", { name: "Main" })
    const toggle = page.getByRole("button", { name: "Sidebar labels" })
    const width = async () => (await page.locator("aside").first().boundingBox()).width
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)

    await nav.getByRole("link", { name: "Skills" }).click()
    await expect(nav.getByRole("link", { name: "Skills" })).toHaveAttribute("aria-current", "page")
    await expect.poll(width).toBe(240)
    await toggle.click()
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await page.reload()
    expect(await width()).toBe(72)
    // Icons only, but each link keeps its name.
    await nav.getByRole("link", { name: "Portfolio" }).click()
    await expect(page.getByRole("heading", { name: "Portfolio" })).toBeVisible()
    await toggle.click()
    await expect.poll(width).toBe(240)

    for (const size of [1280, 1024]) {
        await page.setViewportSize({ width: size, height: 740 })
        expect(await overflow()).toBeLessThanOrEqual(0)
    }

    await page.setViewportSize({ width: 390, height: 740 })
    await expect(nav).toHaveCount(0)
    const open = page.getByRole("button", { name: "Open menu" })
    const drawer = page.getByRole("dialog", { name: "Menu" })
    await open.click()
    await expect(drawer.getByRole("link", { name: "Dashboard" })).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(drawer).toBeHidden()
    await open.click()
    // A tap beside the drawer closes it.
    await page.mouse.click(370, 400)
    await expect(drawer).toBeHidden()
    await open.click()
    await drawer.getByRole("link", { name: "Copilot" }).click()
    await expect(drawer).toBeHidden()
    await expect(page.getByRole("heading", { name: "Career Copilot" })).toBeVisible()

    // Widening the window with the drawer open leaves one menu, not two.
    await open.click()
    await page.setViewportSize({ width: 1280, height: 740 })
    await expect(drawer).toBeHidden()
    await expect(nav).toHaveCount(1)
})


test("the analysis page checks input, takes a dropped or keyboard-chosen file and keeps the form on failure", async ({ page }) => {
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Analyse User")
    await page.getByLabel(/email/i).fill(`analyse-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByRole("heading", { name: "Welcome back, Analyse User" })).toBeVisible()

    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Resume analysis" }).click()
    const go = page.getByRole("button", { name: "Analyse resume" })
    await go.click()
    await expect(page.getByRole("alert")).toHaveText("Job description is required.")
    await page.getByLabel("Job description").fill("React developer who knows Docker.")
    await go.click()
    await expect(page.getByRole("alert")).toHaveText("Upload a resume or provide a candidate summary.")

    const input = page.locator("input[type='file']")
    await input.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") })
    await expect(page.getByRole("alert")).toHaveText("Only PDF resumes are supported.")
    await input.focus()
    await expect(input).toBeFocused()
    await input.setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 x") })
    await expect(page.getByText("cv.pdf")).toBeVisible()
    await page.getByRole("button", { name: "Remove" }).click()
    await expect(page.getByText("cv.pdf")).toHaveCount(0)

    const dropped = await page.evaluateHandle(() => {
        const data = new DataTransfer()
        data.items.add(new File([ "%PDF-1.4 x" ], "dropped.pdf", { type: "application/pdf" }))
        return data
    })
    await page.getByText("Choose a PDF or drop it here").dispatchEvent("drop", { dataTransfer: dropped })
    await expect(page.getByText("dropped.pdf")).toBeVisible()
    await page.getByRole("button", { name: "Remove" }).click()

    // A failed analysis leaves what was typed, and can be sent again.
    await page.getByLabel("Or describe yourself instead").fill("I build React apps.")
    await page.route("**/api/interview/", (route) => (route.request().method() === "POST"
        ? route.fulfill({ status: 503, contentType: "application/json", headers: { "access-control-allow-origin": "http://localhost:4173", "access-control-allow-credentials": "true" }, body: JSON.stringify({ message: "The AI is busy." }) })
        : route.fallback()))
    await go.click()
    await expect(page.getByRole("alert")).toHaveText("The AI is busy.")
    await expect(page.getByLabel("Job description")).toHaveValue("React developer who knows Docker.")
    await expect(go).toBeEnabled()

    await page.setViewportSize({ width: 360, height: 740 })
    await page.addStyleTag({ content: "*:not(.material-symbols-outlined) { font-family: monospace !important }" })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
})

test("public pages lead to sign-up, and a signed-in user is sent to the dashboard", async ({ page }) => {
    await page.goto("/dashboard")
    await expect(page).toHaveURL(/\/login$/)

    await page.goto("/")
    await page.setViewportSize({ width: 360, height: 740 })
    await page.getByRole("button", { name: "Menu" }).click()
    await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Get started" }).click()
    await expect(page).toHaveURL(/\/signup$/)

    await page.getByLabel("Full name").fill("Route User")
    await page.getByLabel("Email Address").fill(`route-${Date.now()}@example.com`)
    await page.locator("#password").fill("Str0ng!pass")
    await page.locator("#confirm").fill("Str0ng!pasz")
    await page.getByRole("button", { name: "Create account" }).click()
    await expect(page.getByText("Passwords do not match.")).toBeVisible()
    await page.locator("#confirm").fill("Str0ng!pass")
    await page.getByRole("button", { name: "Create account" }).click()
    await expect(page).toHaveURL(/\/dashboard$/)

    for (const path of ["/", "/login", "/signup"]) {
        await page.goto(path)
        await expect(page).toHaveURL(/\/dashboard$/)
    }
})

test("search, the application table and details, the job panel and resume changes", async ({ page, context }) => {
    await page.goto("/register")
    await page.getByLabel(/name/i).first().fill("Workspace User")
    await page.getByLabel(/email/i).fill(`workspace-${Date.now()}@example.com`)
    await setPassword(page, "Str0ng!pass")
    await page.getByRole("button", { name: /create account/i }).click()
    await expect(page.getByText("Recent Reports")).toBeVisible()

    // Ctrl+K, type, Enter.
    await page.keyboard.press("Control+k")
    const search = page.getByRole("combobox", { name: "Search pages and reports" })
    await search.fill("applic")
    await search.press("Enter")
    await expect(page).toHaveURL(/\/applications$/)
    await expect(page.getByRole("dialog", { name: "Search" })).toHaveCount(0)

    await page.getByRole("button", { name: "Add application" }).click()
    await page.getByLabel("Company").fill("Globex")
    await page.getByLabel("Job title").fill("React Engineer")
    await page.getByRole("button", { name: "Save application" }).click()
    await page.getByRole("button", { name: "Table" }).click()
    const table = page.getByRole("region", { name: "Applications table" })
    await table.getByLabel("Stage for React Engineer at Globex").selectOption("applied")
    await expect(table.getByLabel("Stage for React Engineer at Globex")).toBeEnabled()
    await table.getByRole("button", { name: "React Engineer", exact: true }).click()
    const details = page.getByRole("dialog", { name: "Application details" })
    await expect(details.getByRole("listitem")).toContainText([ "Saved", "Applied" ])
    await page.keyboard.press("Escape")
    await expect(details).toHaveCount(0)

    // On a phone the job's details open over the list.
    await page.setViewportSize({ width: 390, height: 780 })
    await page.goto("/jobs")
    await page.getByRole("button", { name: "React Developer (Remote)", exact: true }).click()
    const job = page.getByRole("dialog", { name: "Job details" })
    await expect(job.getByRole("link", { name: /Apply on Himalayas/ })).toBeVisible()
    await job.getByRole("button", { name: "Close" }).click()
    await expect(job).toHaveCount(0)

    // A second version of a resume can be compared with the first.
    const pdf = async (line) => {
        const printer = await context.newPage()
        await printer.setContent(`<p>Alex Example</p><p>${line}</p>`)
        const file = await printer.pdf()
        await printer.close()
        return { name: "resume.pdf", mimeType: "application/pdf", buffer: file }
    }
    await page.goto("/resumes")
    await page.getByRole("button", { name: "Add resume" }).click()
    await page.getByLabel("Name").fill("Frontend roles")
    await page.getByLabel(/PDF file/).setInputFiles(await pdf("React developer."))
    await page.getByRole("button", { name: "Save resume" }).click()
    await expect(page.locator("pre")).toContainText("React developer.")
    await page.getByLabel("Upload new version").setInputFiles(await pdf("React and Node.js developer."))
    await expect(page.locator("pre")).toContainText("React and Node.js developer.")
    await page.getByLabel("Show changes since version 1").check()
    await expect(page.locator("pre")).toContainText("Removed: React developer.")
    await expect(page.locator("pre")).toContainText("Added: React and Node.js developer.")
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
})

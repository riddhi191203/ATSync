import { describe, expect, it } from "vitest"
import { salaryOf, toApplication } from "./listing"

describe("job listing", () => {
    it("shows a salary only as far as it is given", () => {
        expect(salaryOf({ minSalary: 100000, maxSalary: 150000, currency: "USD", salaryPeriod: "annual" })).toBe("USD 100,000 – 150,000 (annual)")
        expect(salaryOf({ minSalary: 20, maxSalary: 20, currency: "", salaryPeriod: "hourly" })).toBe("20 (hourly)")
        expect(salaryOf({ minSalary: null, maxSalary: null, currency: "USD", salaryPeriod: "annual" })).toBe("")
    })

    it("saves the source, link and dates, but no description", () => {
        const saved = toApplication({ title: "Developer", company: "", url: "https://himalayas.app/jobs/a", excerpt: "Long text", postedAt: "2026-12-30T00:00:00Z", expiresAt: null })

        expect(saved).toMatchObject({ company: "Not named", jobTitle: "Developer", jobUrl: "https://himalayas.app/jobs/a" })
        expect(saved.notes).toMatch(/^From Himalayas\. Posted .+\.$/)
        expect(JSON.stringify(saved)).not.toContain("Long text")
    })
})

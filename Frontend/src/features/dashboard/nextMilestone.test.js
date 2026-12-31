import { describe, expect, it } from "vitest"
import { nextMilestone } from "./nextMilestone"

const report = (title, completedDays) => ({ title, completedDays, preparationPlan: [ { day: 2 }, { day: 1 }, { day: 3 } ] })
const describeNext = (reports) => {
    const next = nextMilestone(reports)
    return next && `${next.report.title} day ${next.day.day}`
}

describe("next milestone", () => {
    it("starts at day 1 of the newest report", () => {
        expect(describeNext([ report("new"), report("old", []) ])).toBe("new day 1")
    })

    it("follows the plan already being worked on", () => {
        expect(describeNext([ report("new"), report("old", [ 1, 2 ]) ])).toBe("old day 3")
    })

    it("has nothing to offer once the plan is finished, or without reports", () => {
        expect(describeNext([ report("done", [ 1, 2, 3 ]) ])).toBeNull()
        expect(describeNext([])).toBeNull()
    })
})

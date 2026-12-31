const { scoreResume, isQuoted } = require("../src/scoring/matchScore")

const resume = [
    "Jane Doe", "jane@example.com  +91 98765 43210",
    "Skills", "React, Node.js, C++",
    "Experience", "Built REST APIs at Acme, 2024 - 2026",
    "Education", "BSc Computer Science"
].join("\n")

const need = (name, evidence, importance = "required") => ({ name, importance, evidence })

describe("isQuoted", () => {
    it("ignores case, punctuation and line breaks", () => {
        expect(isQuoted("built rest apis, at ACME", resume)).toBe(true)
        expect(isQuoted("Node.js", resume)).toBe(true)
    })

    it.each([ "Kubernetes", "Act", "C#", "", "Built APIs" ])("does not accept %p", (quote) => {
        expect(isQuoted(quote, resume)).toBe(false)
    })
})

describe("scoreResume", () => {
    const requirements = [
        need("React", "React"),
        need("Docker", "Deployed with Docker"),
        need("APIs", "REST APIs", "preferred")
    ]

    it("counts only quotes that are really there", () => {
        const result = scoreResume({ requirements, resume })
        // 65 * 1/2 + 20 * 1 + 15 * 1
        expect(result.matchScore).toBe(68)
        expect(result.requirements[1]).toEqual({ name: "Docker", importance: "required", met: false, evidence: "" })
        expect(result.skillGaps).toEqual([ { skill: "Docker", severity: "high" } ])
        expect(result.scoreMethod).toBe("evidence-v1")
    })

    it("counts a requirement named in the resume even when the AI quotes nothing", () => {
        const result = scoreResume({ requirements: [ need("Node.js", "") ], resume })
        expect(result.requirements[0]).toEqual({ name: "Node.js", importance: "required", met: true, evidence: "Node.js" })
    })

    it("gives the same answer for the same input", () => {
        expect(scoreResume({ requirements, resume })).toEqual(scoreResume({ requirements, resume }))
    })

    it("shares out the weight of a part that does not apply", () => {
        const result = scoreResume({ requirements: [ need("React", "React") ], resume: "", selfDescription: "I know React" })
        expect(result.matchScore).toBe(100)
        expect(result.scoreBreakdown).toEqual([ expect.objectContaining({ id: "required", earned: 100, max: 100 }) ])
    })

    it("names what is missing from the resume, and does not take dates for a phone number", () => {
        const result = scoreResume({ requirements, resume: "Experience\nDeveloper 2019 - 2022" })
        const basics = result.scoreBreakdown.find((part) => part.id === "basics")
        expect(basics.detail).toBe("Not found: email address, phone number, skills section, education section")
    })
})

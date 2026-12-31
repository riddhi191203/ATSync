process.env.GOOGLE_GENAI_API_KEY = "test-key"
jest.mock("puppeteer", () => ({ launch: jest.fn() }))

const { normalizeOption, parseReport } = require("../src/services/ai.service")

describe("normalizeOption", () => {
    it("keeps an allowed value", () => {
        expect(normalizeOption("15", [10, 15, 20], 10)).toBe(15)
    })

    it("falls back when the value is not allowed", () => {
        expect(normalizeOption("999", [10, 15, 20], 10)).toBe(10)
        expect(normalizeOption(undefined, [10, 15, 20], 10)).toBe(10)
    })
})

describe("parseReport", () => {
    const targets = { technical: 4, behavioral: 4, days: 4, jobDescription: "We need React, Node and Docker." }
    const questions = (n) => Array.from({ length: n }, (_, i) => ({ question: `q${i}`, intention: "i", answer: "a" }))
    const days = (n) => Array.from({ length: n }, () => ({ day: 9, focus: "Basics", tasks: [ "read" ] }))
    const report = (over = {}) => ({
        title: "Developer",
        requirements: [ "React", "Node", "Docker" ].map((name) => ({ name, importance: "required", jobQuote: name, evidence: "" })),
        technicalQuestions: questions(4),
        behavioralQuestions: questions(4),
        preparationPlan: days(4),
        ...over
    })

    it("drops invented and repeated requirements", () => {
        const item = (name, jobQuote) => ({ name, importance: "preferred", jobQuote, evidence: "" })
        const requirements = [ item("React", "React"), item("react", "React"), item("Git", "Git") ]
        expect(parseReport(report({ requirements }), targets).requirements.map((r) => r.name)).toEqual([ "React" ])
    })

    it("trims extra items and numbers the days from 1", () => {
        const result = parseReport(report({ technicalQuestions: questions(9), preparationPlan: days(6) }), targets)
        expect(result.technicalQuestions).toHaveLength(4)
        expect(result.preparationPlan.map((d) => d.day)).toEqual([ 1, 2, 3, 4 ])
    })

    it("keeps a slightly short list as it is, without inventing filler", () => {
        expect(parseReport(report({ technicalQuestions: questions(3) }), targets).technicalQuestions).toHaveLength(3)
    })

    it.each([
        [ "far too few questions", { technicalQuestions: questions(1) } ],
        [ "no roadmap", { preparationPlan: undefined } ],
        [ "no job requirements", { requirements: [] } ],
        [ "only requirements the advert never states", { requirements: [ { name: "Git", importance: "preferred", jobQuote: "Git", evidence: "Git" } ] } ],
        [ "an unknown importance", { requirements: [ { name: "x", importance: "vital", jobQuote: "React", evidence: "" } ] } ],
        [ "an empty title", { title: " " } ]
    ])("rejects %s", (_, over) => {
        expect(() => parseReport(report(over), targets)).toThrow()
    })
})

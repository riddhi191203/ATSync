process.env.GOOGLE_GENAI_API_KEY = "test-key"
jest.mock("puppeteer", () => ({ launch: jest.fn() }))

const { normalizeOption, ensureQuestionLength, ensureRoadmapLength } = require("../src/services/ai.service")

describe("normalizeOption", () => {
    it("keeps an allowed value", () => {
        expect(normalizeOption("15", [10, 15, 20], 10)).toBe(15)
    })

    it("falls back when the value is not allowed", () => {
        expect(normalizeOption("999", [10, 15, 20], 10)).toBe(10)
        expect(normalizeOption(undefined, [10, 15, 20], 10)).toBe(10)
    })
})

describe("ensureQuestionLength", () => {
    const question = (n) => ({ question: `q${n}`, intention: "i", answer: "a" })

    it("fills up missing questions", () => {
        const result = ensureQuestionLength([question(1)], 3, "Technical")
        expect(result).toHaveLength(3)
        expect(result[0].question).toBe("q1")
    })

    it("trims extra questions", () => {
        expect(ensureQuestionLength([question(1), question(2), question(3)], 2, "Technical")).toHaveLength(2)
    })

    it("copes with a missing list", () => {
        expect(ensureQuestionLength(undefined, 2, "Behavioral")).toHaveLength(2)
    })
})

describe("ensureRoadmapLength", () => {
    it("returns exactly the requested days, numbered from 1", () => {
        const plan = ensureRoadmapLength([{ focus: "Basics", tasks: ["read"] }], 7)
        expect(plan).toHaveLength(7)
        expect(plan.map((d) => d.day)).toEqual([1, 2, 3, 4, 5, 6, 7])
        expect(plan[0].focus).toBe("Basics")
    })
})

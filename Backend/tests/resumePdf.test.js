process.env.GOOGLE_GENAI_API_KEY = "test-key"

const mockGenerate = jest.fn()
jest.mock("@google/genai", () => ({ GoogleGenAI: class { constructor() { this.models = { generateContent: mockGenerate } } } }))

const mockPage = {
    setJavaScriptEnabled: jest.fn(),
    setRequestInterception: jest.fn(),
    on: jest.fn(),
    setContent: jest.fn(),
    pdf: jest.fn().mockResolvedValue(Buffer.from("%PDF-test")),
    close: jest.fn().mockResolvedValue()
}
jest.mock("puppeteer", () => ({ launch: jest.fn().mockResolvedValue({ on: jest.fn(), newPage: async () => mockPage }) }))

const { generateResumePdf } = require("../src/services/ai.service")
const { parseResume, renderResumeHtml } = require("../src/pdf/resumeTemplate")

const resume = (over = {}) => ({
    name: "Jane Doe", headline: "Developer", contact: [ "jane@example.com" ], summary: "Builds web apps.",
    skills: [ { category: "Web", items: [ "React" ] } ],
    experience: [ { title: "Developer", subtitle: "Acme", dates: "2024", bullets: [ "Built things" ] } ],
    projects: [], education: [], additional: [], ...over
})

describe("resume template", () => {
    it("shows the candidate's details and skips empty sections", () => {
        const html = renderResumeHtml(resume())
        expect(html).toContain("Jane Doe")
        expect(html).toContain("<h2>Experience</h2>")
        expect(html).not.toContain("<h2>Projects</h2>")
    })

    it("turns markup from the AI into plain text", () => {
        const attack = "<img src=http://169.254.169.254/ onerror=alert(1)><script>x()</script>"
        const html = renderResumeHtml(resume({
            name: attack, summary: attack, contact: [ attack ],
            experience: [ { title: attack, subtitle: attack, dates: attack, bullets: [ attack ] } ],
            additional: [ { heading: attack, items: [ attack ] } ]
        }))
        expect(html).not.toMatch(/<img|<script/)
        expect(html).toContain("&lt;script&gt;")
    })

    it("rejects an answer with no resume content", () => {
        expect(() => parseResume(resume({ summary: "", skills: [], experience: [] }))).toThrow()
    })
})

describe("generateResumePdf", () => {
    it("prints our template with scripts and network switched off", async () => {
        mockGenerate.mockResolvedValue({ text: JSON.stringify(resume()) })

        await generateResumePdf({ resume: "Jane", selfDescription: "", jobDescription: "React developer" })

        expect(mockPage.setJavaScriptEnabled).toHaveBeenCalledWith(false)
        expect(mockPage.setRequestInterception).toHaveBeenCalledWith(true)
        const abort = jest.fn()
        mockPage.on.mock.calls.find(([ event ]) => event === "request")[1]({ abort })
        expect(abort).toHaveBeenCalled()
        expect(mockPage.setContent.mock.calls[0][0]).toContain("Jane Doe")
        expect(JSON.stringify(mockGenerate.mock.calls[0][0].config.responseSchema)).not.toContain("$ref")
    })
})

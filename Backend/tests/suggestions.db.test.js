process.env.JWT_SECRET = "test-secret"
process.env.AI_RATE_LIMIT = "1000"

jest.mock("../src/services/gemini", () => ({ generateJson: jest.fn() }))
jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server-core")
const app = require("../src/app")
const { generateJson } = require("../src/services/gemini")
const { parseSuggestions } = require("../src/services/suggestion.service")
const userModel = require("../src/models/user.model")
const reportModel = require("../src/models/interviewReport.model")

let database, alice, bob

const signUp = async (name) => {
    const user = await userModel.create({ username: name, email: `${name}@example.com`, password: "x" })
    return { id: user._id, token: jwt.sign({ id: user._id }, process.env.JWT_SECRET) }
}
const as = ({ token }) => Object.fromEntries([ "get", "post", "patch", "delete" ].map((method) =>
    [ method, (url) => request(app)[method](url).set("Authorization", `Bearer ${token}`) ]))

const RESUME = "Alex Example\nBuilt a booking site in React used by 200 people.\nResponsible for the team's testing work."
const rewrite = (current, suggested) => ({ section: "Experience", current, suggested, reason: "Clearer." })
const LINE = "Built a booking site in React used by 200 people."
const check = (suggested, current = LINE) =>
    parseSuggestions({ suggestions: [ rewrite(current, suggested) ] }, { resume: RESUME, selfDescription: "", missing: [ "Docker", "unit testing" ] })

describe("what a suggestion may say", () => {
    it.each([
        "Developed a React booking site that 200 people used.",
        "Built a React booking site for 200 people, cutting booking time by [how much]."
    ])("keeps %s", (suggested) => {
        expect(check(suggested)).toHaveLength(1)
    })

    it.each([
        [ "a new number", "Built a React booking site used by 5,000 people." ],
        [ "a new tool", "Built a booking site in React and Redux for 200 people." ],
        [ "a skill the job asks for", "Built and deployed with docker a React booking site for 200 people." ],
        [ "no change", LINE ]
    ])("drops a rewrite with %s", (_, suggested) => {
        expect(check(suggested)).toEqual([])
    })

    it("drops a rewrite of a line the resume does not have", () => {
        expect(check("Led testing for the team.", "Managed a team of testers.")).toEqual([])
    })
})

describe("suggestions for a report", () => {
    beforeAll(async () => {
        database = await MongoMemoryServer.create()
        await mongoose.connect(database.getUri())
    }, 300000)

    afterAll(async () => {
        await mongoose.disconnect()
        await database.stop()
    })

    beforeEach(async () => {
        jest.clearAllMocks()
        await mongoose.connection.db.dropDatabase()
        alice = await signUp("alice")
        bob = await signUp("bob")
        generateJson.mockImplementation(async (prompt, schema, validate) =>
            validate({ suggestions: [ rewrite(LINE, "Developed a React booking site that 200 people used.") ] }))
    })

    const report = (over = {}) => reportModel.create({ user: alice.id, title: "Developer", jobDescription: "React", resume: RESUME, ...over })
    const ask = (user, id) => as(user).post(`/api/interview/report/${id}/suggestions`)

    it("saves them on the report and keeps them out of the list", async () => {
        const { _id } = await report()

        expect((await ask(alice, _id)).body.suggestions.items).toHaveLength(1)

        const saved = await as(alice).get(`/api/interview/report/${_id}`)
        expect(saved.body.interviewReport.suggestions.items[0].current).toBe(LINE)
        const [ listed ] = (await as(alice).get("/api/interview")).body.interviewReports
        expect(listed.suggestions).toBeUndefined()
    })

    it("is only for the owner, and needs a resume", async () => {
        const mine = await report()
        const typed = await report({ resume: "", selfDescription: "I build things" })

        expect((await ask(bob, mine._id)).status).toBe(404)
        expect((await ask(alice, typed._id)).status).toBe(400)
        expect(generateJson).not.toHaveBeenCalled()
    })
})

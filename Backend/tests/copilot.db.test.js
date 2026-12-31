process.env.JWT_SECRET = "test-secret"
process.env.COPILOT_RATE_LIMIT = "1000"

jest.mock("../src/services/gemini", () => ({ generateJson: jest.fn() }))
jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server-core")
const app = require("../src/app")
const { generateJson } = require("../src/services/gemini")
const { AiUnavailableError } = require("../src/utils/retry")
const { redact } = require("../src/services/copilotContext")
const userModel = require("../src/models/user.model")
const resumeModel = require("../src/models/resume.model")
const reportModel = require("../src/models/interviewReport.model")
const applicationModel = require("../src/models/application.model")
const skillModel = require("../src/models/userSkill.model")
const sessionModel = require("../src/models/interviewSession.model")
const conversationModel = require("../src/models/conversation.model")

let database, alice, bob

const signUp = async (name) => {
    const user = await userModel.create({ username: name, email: `${name}@example.com`, password: "x" })
    return { id: user._id, token: jwt.sign({ id: user._id }, process.env.JWT_SECRET) }
}
const as = ({ token }) => Object.fromEntries([ "get", "post", "put", "patch", "delete" ].map((method) =>
    [ method, (url) => request(app)[method](url).set("Authorization", `Bearer ${token}`) ]))

const URL = "/api/v1/copilot"
let sent

/** Puts one of every kind of record in a user's account, all carrying the same marker word. */
const fill = async (user, marker) => {
    await userModel.updateOne({ _id: user.id }, { careerGoal: `${marker} goal` })
    await reportModel.create({ user: user.id, title: `${marker} report`, jobDescription: "x", requirements: [ { name: `${marker} gap`, met: false, importance: "required" } ] })
    await applicationModel.create({ user: user.id, company: `${marker} company`, jobTitle: "Dev", notes: `${marker} note, call +91 98765 43210 or hr@${marker}.example.com` })
    await skillModel.create({ user: user.id, name: `${marker} skill`, key: `${marker}skill` })
    await resumeModel.create({ user: user.id, name: `${marker} resume`, versions: [ { text: `${marker} text, me@${marker}.example.com` } ] })
    await sessionModel.create({ user: user.id, role: `${marker} role` })
}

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
    sent = []
    generateJson.mockImplementation(async (prompt, schema, validate) => {
        sent.push(prompt)
        return validate({ answer: "Start with the report [R1].", actions: [ "Do one thing" ], sources: [ "R1", "A1", "R7", "nonsense" ] })
    })
})

const ask = (user, message = "What next?") => as(user).post(`${URL}/conversations`).send({ message })

describe("career copilot", () => {
    it("sends the user's own records and nobody else's", async () => {
        await fill(alice, "alicemark")
        await fill(bob, "bobmark")

        await ask(alice)

        for (const kind of [ "goal", "report", "gap", "company", "note", "skill", "text", "role" ]) {
            expect(sent[0]).toContain(`alicemark ${kind}`)
        }
        expect(sent[0]).not.toContain("bobmark")
    })

    it("strips email addresses and phone numbers", async () => {
        await fill(alice, "alicemark")

        await ask(alice, "Mail me at someone@example.org")

        expect(sent[0]).not.toMatch(/98765|example\.(com|org)/)
        expect(redact("2024 - 2026")).toBe("2024 - 2026")
    })

    it("links only records it was given and hides the tags", async () => {
        await fill(alice, "alicemark")

        const [ , answer ] = (await ask(alice)).body.conversation.messages

        expect(answer.content).toBe("Start with the report.")
        expect(answer.sources.map((s) => s.label)).toEqual([ "Report: alicemark report", "Dev at alicemark company" ])
        expect(answer.sources[1].to).toBe("/applications")
    })

    it("keeps one user's conversations from another", async () => {
        const { conversation } = (await ask(alice)).body
        const url = `${URL}/conversations/${conversation._id}`

        expect((await as(bob).get(url)).status).toBe(404)
        expect((await as(bob).post(`${url}/messages`).send({ message: "hello" })).status).toBe(404)
        expect((await as(bob).delete(url)).status).toBe(404)
        expect((await as(bob).get(URL)).body.conversations).toEqual([])
        expect((await as(alice).post(`${url}/messages`).send({ message: "and then?" })).body.conversation.messages).toHaveLength(4)
        expect(sent.at(-1)).toContain("assistant: Start with the report.")
        expect((await as(alice).delete(url)).status).toBe(204)
    })

    it("saves nothing when there is no answer", async () => {
        generateJson.mockRejectedValueOnce(new AiUnavailableError())

        expect((await ask(alice)).status).toBe(503)
        expect(await conversationModel.countDocuments()).toBe(0)
    })

    it("saves the goal and checks what is sent", async () => {
        expect((await as(alice).put(`${URL}/goal`).send({ goal: " Frontend lead " })).body.goal).toBe("Frontend lead")
        expect((await as(alice).get(URL)).body.goal).toBe("Frontend lead")
        expect((await as(alice).put(`${URL}/goal`).send({ goal: "x".repeat(501) })).status).toBe(400)
        expect((await ask(alice, " ")).status).toBe(400)
        expect((await ask(alice, "x".repeat(1001))).status).toBe(400)
        expect(generateJson).not.toHaveBeenCalled()
    })

    it("stops at 20 conversations and 40 messages", async () => {
        await conversationModel.insertMany(Array.from({ length: 19 }, () => ({ user: alice.id, title: "t" })))
        const full = await conversationModel.create({ user: alice.id, title: "full", messages: Array.from({ length: 40 }, () => ({ role: "user", content: "x" })) })

        expect((await ask(alice)).status).toBe(409)
        expect((await as(alice).post(`${URL}/conversations/${full._id}/messages`).send({ message: "more" })).status).toBe(409)
    })
})

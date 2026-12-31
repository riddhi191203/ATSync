process.env.JWT_SECRET = "test-secret"
process.env.PRACTICE_RATE_LIMIT = "1000"

jest.mock("../src/services/gemini", () => ({ generateJson: jest.fn() }))
jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server-core")
const app = require("../src/app")
const { generateJson } = require("../src/services/gemini")
const { AiUnavailableError } = require("../src/utils/retry")
const userModel = require("../src/models/user.model")
const reportModel = require("../src/models/interviewReport.model")
const sessionModel = require("../src/models/interviewSession.model")

let database, alice, bob

const signUp = async (name) => {
    const user = await userModel.create({ username: name, email: `${name}@example.com`, password: "x" })
    return { id: user._id, token: jwt.sign({ id: user._id }, process.env.JWT_SECRET) }
}
const as = ({ token }) => Object.fromEntries([ "get", "post", "put", "patch", "delete" ].map((method) =>
    [ method, (url) => request(app)[method](url).set("Authorization", `Bearer ${token}`) ]))

const URL = "/api/v1/interviews"
const ANSWER = "In my last project I rewrote the search page and cut load time in half."

const rating = (id, points, quote = "") => ({ id, points, reason: "Because.", quote })
const assessment = {
    criteria: [ rating("depth", 2), rating("relevance", 4, "rewrote the search page"), rating("evidence", 3, "I led a team of ten"), rating("structure", 1) ],
    strengths: [ "Specific" ],
    improvements: [ "Say what you learned" ]
}
const written = { questions: [ 1, 2, 3, 4, 5 ].map((n) => ({ question: `Q${n}`, intention: "i", kind: n > 3 ? "behavioral" : "technical" })) }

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
    // The real checks run on what the fake model returns.
    generateJson.mockImplementation(async (prompt, schema, validate) =>
        validate(prompt.includes("Assess this interview answer") ? assessment : written))
})

const start = async (user = alice) => (await as(user).post(URL).send({ role: "React Developer" })).body.session
const answer = (user, session, text = ANSWER) =>
    as(user).put(`${URL}/${session._id}/questions/${session.questions[0]._id}/answer`).send({ answer: text })

describe("interview practice", () => {
    it("writes questions for a role and shows the rubric up front", async () => {
        const response = await as(alice).post(URL).send({ role: "React Developer" })

        expect(response.status).toBe(201)
        expect(response.body.session.questions).toHaveLength(5)
        expect(response.body.rubric.criteria.map((c) => c.id)).toEqual([ "relevance", "evidence", "structure", "depth" ])
    })

    it("adds up the ratings itself and keeps only quotes the answer contains", async () => {
        const session = await start()

        const [ question ] = (await answer(alice, session)).body.session.questions

        expect(question.feedback.score).toBe(63)
        expect(question.feedback.criteria.map((c) => c.quote)).toEqual([ "rewrote the search page", "", "", "" ])
        const [ listed ] = (await as(alice).get(URL)).body.sessions
        expect(listed).toMatchObject({ answered: 1, total: 5, averageScore: 63 })
    })

    it("keeps the answer when the assessment fails", async () => {
        const session = await start()
        generateJson.mockRejectedValueOnce(new AiUnavailableError())

        expect((await answer(alice, session)).status).toBe(503)

        const [ question ] = (await as(alice).get(`${URL}/${session._id}`)).body.session.questions
        expect(question.answer).toBe(ANSWER)
        expect(question.feedback).toBeUndefined()
    })

    it("uses a report's questions without an AI call, new ones next time", async () => {
        const many = (kind) => Array.from({ length: 10 }, (_, i) => ({ question: `${kind} ${i}`, intention: "i", answer: "Model answer" }))
        const report = await reportModel.create({
            user: alice.id, title: "Developer", jobDescription: "React",
            technicalQuestions: many("T"), behavioralQuestions: many("B")
        })
        const from = async (user) => as(user).post(URL).send({ reportId: String(report._id) })

        const first = (await from(alice)).body.session
        const second = (await from(alice)).body.session

        expect(generateJson).not.toHaveBeenCalled()
        expect(first.questions.map((q) => q.question)).toEqual([ "T 0", "T 1", "T 2", "B 0", "B 1" ])
        expect(second.questions.map((q) => q.question)).toEqual([ "T 3", "T 4", "T 5", "B 2", "B 3" ])
        expect(first.questions[0].sampleAnswer).toBeUndefined()
        expect((await answer(alice, first)).body.session.questions[0].sampleAnswer).toBe("Model answer")
        expect((await from(bob)).status).toBe(404)
    })

    it("hides one user's session from another", async () => {
        const session = await start()
        const url = `${URL}/${session._id}`

        expect((await as(bob).get(url)).status).toBe(404)
        expect((await answer(bob, session)).status).toBe(404)
        expect((await as(bob).delete(url)).status).toBe(404)
        expect((await as(bob).get(URL)).body.sessions).toEqual([])
        expect((await as(alice).delete(url)).status).toBe(204)
    })

    it("checks what is sent before calling the AI", async () => {
        const session = await start()
        generateJson.mockClear()

        expect((await answer(alice, session, "Too short")).status).toBe(400)
        expect((await answer(alice, session, "x".repeat(3001))).status).toBe(400)
        expect((await as(alice).post(URL).send({ role: " " })).status).toBe(400)
        expect((await as(alice).post(URL).send({ role: "Dev", type: "voice" })).status).toBe(400)
        expect(generateJson).not.toHaveBeenCalled()
    })

    it("stops at 50 sessions", async () => {
        await sessionModel.insertMany(Array.from({ length: 50 }, () => ({ user: alice.id, role: "Dev" })))
        expect((await as(alice).post(URL).send({ role: "Dev" })).status).toBe(409)
    })
})

describe("assessment checks", () => {
    const { parseFeedback } = require("../src/services/practice.service")

    it.each([
        [ "a missing criterion", { criteria: assessment.criteria.slice(1) } ],
        [ "points outside the scale", { criteria: assessment.criteria.map((c) => ({ ...c, points: 9 })) } ],
        [ "no advice", { improvements: [] } ]
    ])("rejects %s", (_, over) => {
        expect(() => parseFeedback({ ...assessment, ...over }, ANSWER)).toThrow()
    })
})

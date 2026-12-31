process.env.JWT_SECRET = "test-secret"
process.env.AI_RATE_LIMIT = "1000"

jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server-core")
const app = require("../src/app")
const userModel = require("../src/models/user.model")
const resumeModel = require("../src/models/resume.model")
const reportModel = require("../src/models/interviewReport.model")
const applicationModel = require("../src/models/application.model")

let database, alice, bob

const signUp = async (name) => {
    const user = await userModel.create({ username: name, email: `${name}@example.com`, password: "x" })
    return { id: user._id, token: jwt.sign({ id: user._id }, process.env.JWT_SECRET) }
}
const as = ({ token }) => Object.fromEntries([ "get", "post", "patch", "delete" ].map((method) =>
    [ method, (url) => request(app)[method](url).set("Authorization", `Bearer ${token}`) ]))

const URL = "/api/v1/applications"
const add = (user, fields = {}) => as(user).post(URL).send({ company: "Acme", jobTitle: "React Developer", ...fields })

beforeAll(async () => {
    database = await MongoMemoryServer.create()
    await mongoose.connect(database.getUri())
}, 300000)

afterAll(async () => {
    await mongoose.disconnect()
    await database.stop()
})

beforeEach(async () => {
    await mongoose.connection.db.dropDatabase()
    alice = await signUp("alice")
    bob = await signUp("bob")
})

describe("application tracker", () => {
    it("records each stage an application has been in", async () => {
        const { application } = (await add(alice, { jobDescription: "Build things" })).body
        const url = `${URL}/${application._id}`
        await as(alice).patch(url).send({ stage: "applied" })
        await as(alice).patch(url).send({ notes: "Sent on Monday" })
        const updated = (await as(alice).patch(url).send({ stage: "interview" })).body.application

        expect(updated.stageHistory.map((entry) => entry.stage)).toEqual([ "saved", "applied", "interview" ])
        expect(updated.notes).toBe("Sent on Monday")
        const listed = (await as(alice).get(URL)).body.applications
        expect(listed[0]).not.toHaveProperty("jobDescription")
    })

    it("sets and clears a follow-up date", async () => {
        const { application } = (await add(alice, { followUpAt: "2027-01-15" })).body
        expect(application.followUpAt).toBe("2027-01-15T00:00:00.000Z")

        const cleared = await as(alice).patch(`${URL}/${application._id}`).send({ followUpAt: "" })
        expect(cleared.body.application.followUpAt).toBeNull()
    })

    it.each([
        [ "a missing company", { company: " " } ],
        [ "a script link", { jobUrl: "javascript:alert(1)" } ],
        [ "an unknown stage", { stage: "hired" } ],
        [ "an impossible date", { followUpAt: "2027-13-40" } ],
        [ "notes that are too long", { notes: "x".repeat(5001) } ],
        [ "a value that is not text", { company: { $gt: "" } } ]
    ])("refuses %s", async (_, fields) => {
        const response = await add(alice, fields)
        expect(response.status).toBe(400)
        expect(response.body.message).toBeTruthy()
    })

    it("ignores an owner sent by the client", async () => {
        await add(alice, { user: String(bob.id) })
        expect((await as(bob).get(URL)).body.applications).toEqual([])
    })

    it("hides one user's application from another", async () => {
        const { application } = (await add(alice)).body
        const url = `${URL}/${application._id}`

        expect((await as(bob).get(url)).status).toBe(404)
        expect((await as(bob).patch(url).send({ notes: "mine" })).status).toBe(404)
        expect((await as(bob).delete(url)).status).toBe(404)
        expect((await request(app).get(URL)).status).toBe(401)
        expect((await as(alice).delete(url)).status).toBe(204)
    })

    it("links only the owner's resume and report, and unlinks a deleted report", async () => {
        const resume = await resumeModel.create({ user: alice.id, name: "Main", versions: [ { text: "text" } ] })
        const report = await reportModel.create({ user: alice.id, title: "Developer", jobDescription: "React" })
        const links = { resumeId: String(resume._id), reportId: String(report._id) }

        expect((await add(bob, { resumeId: links.resumeId })).status).toBe(404)
        expect((await add(bob, { reportId: links.reportId })).status).toBe(404)

        const { application } = (await add(alice, links)).body
        expect(application).toMatchObject({ ...links, resumeName: "Main" })

        await as(alice).delete(`/api/interview/report/${report._id}`)
        const after = (await as(alice).get(`${URL}/${application._id}`)).body.application
        expect(after.reportId).toBeNull()
    })

    it("stops at 200 applications", async () => {
        await applicationModel.insertMany(Array.from({ length: 200 }, () => ({ user: alice.id, company: "A", jobTitle: "B" })))
        expect((await add(alice)).status).toBe(409)
    })
})

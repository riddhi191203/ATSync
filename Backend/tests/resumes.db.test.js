process.env.JWT_SECRET = "test-secret"
process.env.AI_RATE_LIMIT = "1000"
process.env.UPLOAD_RATE_LIMIT = "1000"

jest.mock("pdf-parse", () => ({ PDFParse: class {
    constructor(data) { this.data = data }
    getText() { return Promise.resolve({ text: Buffer.from(this.data).toString().slice(5) }) }
} }))
jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server-core")
const app = require("../src/app")
const ai = require("../src/services/ai.service")
const userModel = require("../src/models/user.model")

let database, alice, bob

const signUp = async (name) => {
    const user = await userModel.create({ username: name, email: `${name}@example.com`, password: "x" })
    return jwt.sign({ id: user._id }, process.env.JWT_SECRET)
}
const as = (token) => ({
    get: (url) => request(app).get(url).set("Authorization", `Bearer ${token}`),
    post: (url) => request(app).post(url).set("Authorization", `Bearer ${token}`),
    patch: (url) => request(app).patch(url).set("Authorization", `Bearer ${token}`),
    delete: (url) => request(app).delete(url).set("Authorization", `Bearer ${token}`)
})

const pdf = (text) => Buffer.from(`%PDF-${text}`)
const save = (token, name = "Main", text = "Alice Example, React developer") =>
    as(token).post("/api/v1/resumes").field("name", name).attach("resume", pdf(text), { filename: "cv.pdf", contentType: "application/pdf" })
const addVersion = (token, id, text) =>
    as(token).post(`/api/v1/resumes/${id}/versions`).attach("resume", pdf(text), { filename: "cv2.pdf", contentType: "application/pdf" })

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
    ai.generateInterviewReport.mockResolvedValue({ title: "Developer", matchScore: 50 })
})

describe("resume library", () => {
    it("saves a resume and keeps its text out of the list", async () => {
        expect((await save(alice)).status).toBe(201)

        const list = await as(alice).get("/api/v1/resumes")

        expect(list.body.resumes).toHaveLength(1)
        expect(list.body.resumes[0].versions[0]).not.toHaveProperty("text")
        const full = await as(alice).get(`/api/v1/resumes/${list.body.resumes[0]._id}`)
        expect(full.body.resume.versions[0].text).toBe("Alice Example, React developer")
    })

    it("needs a sign-in", async () => {
        expect((await request(app).get("/api/v1/resumes")).status).toBe(401)
    })

    it("hides one user's resume from another, for every action", async () => {
        const { resume } = (await save(alice)).body
        const url = `/api/v1/resumes/${resume._id}`

        expect((await as(bob).get("/api/v1/resumes")).body.resumes).toEqual([])
        expect((await as(bob).get(url)).status).toBe(404)
        expect((await as(bob).patch(url).send({ name: "mine now" })).status).toBe(404)
        expect((await addVersion(bob, resume._id, "Bob was here, a long line")).status).toBe(404)
        expect((await as(bob).delete(`${url}/versions/${resume.versions[0]._id}`)).status).toBe(404)
        expect((await as(bob).delete(url)).status).toBe(404)
        const analysis = await as(bob).post("/api/interview").field("jobDescription", "React").field("resumeId", resume._id)
        expect(analysis.status).toBe(404)
        expect(ai.generateInterviewReport).not.toHaveBeenCalled()

        expect((await as(alice).get(url)).body.resume.name).toBe("Main")
    })

    it("limits resumes and versions, and keeps at least one version", async () => {
        const { resume } = (await save(alice)).body
        const url = `/api/v1/resumes/${resume._id}`
        expect((await as(alice).delete(`${url}/versions/${resume.versions[0]._id}`)).status).toBe(409)

        for (let i = 2; i <= 10; i++) expect((await addVersion(alice, resume._id, `Alice Example version ${i}`)).status).toBe(201)
        expect((await addVersion(alice, resume._id, "Alice Example version 11")).status).toBe(409)

        for (let i = 2; i <= 10; i++) expect((await save(alice, `Resume ${i}`)).status).toBe(201)
        expect((await save(alice, "One too many")).status).toBe(409)
    })

    it.each([ "", "x".repeat(61) ])("refuses the name %p", async (name) => {
        expect((await save(alice, name)).status).toBe(400)
    })
})

describe("analysing a saved resume", () => {
    const analyse = (fields) => {
        const call = as(alice).post("/api/interview").field("jobDescription", "React developer")
        Object.entries(fields).forEach(([ key, value ]) => call.field(key, value))
        return call
    }

    it("uses the latest version, or the one asked for, and the report survives deletion", async () => {
        const { resume } = (await save(alice)).body
        await addVersion(alice, resume._id, "Alice Example, newer text")

        await analyse({ resumeId: resume._id })
        await analyse({ resumeId: resume._id, resumeVersionId: resume.versions[0]._id })
        expect(ai.generateInterviewReport.mock.calls.map(([ input ]) => input.resume))
            .toEqual([ "Alice Example, newer text", "Alice Example, React developer" ])

        await as(alice).delete(`/api/v1/resumes/${resume._id}`)
        const reports = (await as(alice).get("/api/interview")).body.interviewReports
        expect(reports.map((r) => r.resumeName)).toEqual([ "Main", "Main" ])
    })

    it("only lets the owner delete a report", async () => {
        const report = (await analyse({ selfDescription: "I build things" })).body.interviewReport
        const url = `/api/interview/report/${report._id}`

        expect((await as(bob).delete(url)).status).toBe(404)
        expect((await as(alice).delete(url)).status).toBe(204)
        expect((await as(alice).get(url)).status).toBe(404)
    })
})

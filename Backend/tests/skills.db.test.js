process.env.JWT_SECRET = "test-secret"
process.env.AI_RATE_LIMIT = "1000"

jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server-core")
const app = require("../src/app")
const userModel = require("../src/models/user.model")
const reportModel = require("../src/models/interviewReport.model")
const skillModel = require("../src/models/userSkill.model")

let database, alice, bob

const signUp = async (name) => {
    const user = await userModel.create({ username: name, email: `${name}@example.com`, password: "x" })
    return { id: user._id, token: jwt.sign({ id: user._id }, process.env.JWT_SECRET) }
}
const as = ({ token }) => Object.fromEntries([ "get", "post", "put", "patch", "delete" ].map((method) =>
    [ method, (url) => request(app)[method](url).set("Authorization", `Bearer ${token}`) ]))

const URL = "/api/v1/skills"
const report = (user, requirements, extra = {}) =>
    reportModel.create({ user: user.id, title: "Developer", jobDescription: "React", requirements, ...extra })
const need = (name, met, importance = "required") => ({ name, met, importance, evidence: met ? `Used ${name}` : "" })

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
    await skillModel.syncIndexes()
    alice = await signUp("alice")
    bob = await signUp("bob")
})

describe("skills", () => {
    it("suggests skills the reports showed and counts the ones they did not", async () => {
        await report(alice, [ need("React", true), need("Docker", false), need("AWS", false, "preferred") ])
        await report(alice, [ need("docker", false), need("AWS", true) ])
        await report(bob, [ need("Kubernetes", false) ])

        const { body } = await as(alice).get(URL)

        expect(body.suggestions.map((s) => s.name).sort()).toEqual([ "AWS", "React" ])
        // AWS was shown by one resume, so it is not a gap.
        expect(body.gaps).toEqual([ expect.objectContaining({ key: "docker", reports: 2, required: 2 }) ])
    })

    it("still reads gaps from a report made before requirements were stored", async () => {
        await report(alice, [], { skillGaps: [ { skill: "GraphQL", severity: "high" }, { skill: "high", severity: "medium" } ] })
        expect((await as(alice).get(URL)).body.gaps.map((g) => g.name)).toEqual([ "GraphQL" ])
    })

    it("takes evidence from the user's own report only", async () => {
        const mine = await report(alice, [ need("React", true), need("Docker", false) ])
        const add = (user, fields) => as(user).post(URL).send(fields)

        expect((await add(bob, { name: "React", reportId: String(mine._id) })).status).toBe(404)
        expect((await add(alice, { name: "Docker", reportId: String(mine._id) })).status).toBe(404)
        const added = await add(alice, { name: "React", reportId: String(mine._id), evidence: "made up" })
        expect(added.body.skill).toMatchObject({ source: "report", evidence: "Used React" })
        expect((await as(alice).get(URL)).body.suggestions).toEqual([])
    })

    it("keeps one of each name and checks what is sent", async () => {
        const add = (fields) => as(alice).post(URL).send(fields)

        expect((await add({ name: "Node.js" })).status).toBe(201)
        expect((await add({ name: "NodeJS" })).status).toBe(409)
        expect((await add({ name: "C" })).status).toBe(201)
        expect((await add({ name: "C#" })).status).toBe(201)
        expect((await add({ name: "  " })).status).toBe(400)
        expect((await add({ name: "Go", level: "guru" })).status).toBe(400)
    })

    it("hides one user's skill from another", async () => {
        const { skill } = (await as(alice).post(URL).send({ name: "React" })).body
        const url = `${URL}/${skill._id}`

        expect((await as(bob).patch(url).send({ level: "advanced" })).status).toBe(404)
        expect((await as(bob).delete(url)).status).toBe(404)
        expect((await as(alice).patch(url).send({ level: "advanced" })).body.skill.level).toBe("advanced")
        expect((await as(alice).delete(url)).status).toBe(204)
    })
})

describe("preparation plan progress", () => {
    const plan = { preparationPlan: [ { day: 1, focus: "Basics", tasks: [ "Read" ] }, { day: 2, focus: "Practice", tasks: [ "Build" ] } ] }

    it("ticks and unticks days of the owner's plan", async () => {
        const made = await report(alice, [], plan)
        const url = `/api/interview/report/${made._id}/progress`
        const set = (user, day, done) => as(user).put(url).send({ day, done })

        await set(alice, 1, true)
        expect((await set(alice, 1, true)).body.completedDays).toEqual([ 1 ])
        expect((await set(alice, 1, false)).body.completedDays).toEqual([])
        expect((await set(alice, 9, true)).status).toBe(404)
        expect((await set(alice, "1", true)).status).toBe(400)
        expect((await set(bob, 2, true)).status).toBe(404)

        const [ listed ] = (await as(alice).get("/api/interview")).body.interviewReports
        expect(listed.preparationPlan.map((d) => d.focus)).toEqual([ "Basics", "Practice" ])
        expect(listed.preparationPlan[0].tasks).toBeUndefined()
    })
})

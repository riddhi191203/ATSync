process.env.JWT_SECRET = "test-secret"
process.env.AUTH_RATE_LIMIT = "1000"

jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server-core")
const app = require("../src/app")

let database

// One record in every collection that belongs to a user, written directly so
// that each model's required fields do not matter here.
const owned = () => Object.values(mongoose.models).filter((model) => model.schema.path("user"))
const giveRecords = (user) => Promise.all(owned().map((model) => model.collection.insertOne({ user: new mongoose.Types.ObjectId(user.id), key: user.id })))
const recordsOf = async (user) => {
    const counts = await Promise.all(owned().map((model) => model.countDocuments({ user: user.id })))
    return counts.reduce((sum, n) => sum + n, 0)
}

const register = async (name) => {
    const { body } = await request(app).post("/api/auth/register").send({ username: name, email: `${name}@example.com`, password: "Str0ng!pass" })
    return { id: body.user.id, token: body.token, email: `${name}@example.com` }
}
const remove = (user, body) => request(app).delete("/api/auth/account").set("Authorization", `Bearer ${user.token}`).send(body)
const me = (user) => request(app).get("/api/auth/get-me").set("Authorization", `Bearer ${user.token}`)

beforeAll(async () => {
    database = await MongoMemoryServer.create()
    await mongoose.connect(database.getUri())
}, 300000)

afterAll(async () => {
    await mongoose.disconnect()
    await database.stop()
})

beforeEach(() => mongoose.connection.db.dropDatabase())

describe("deleting an account", () => {
    it("covers every collection that belongs to a user", () => {
        expect(owned().map((model) => model.modelName).sort()).toEqual([
            "Application", "Conversation", "InterviewReport", "InterviewSession", "Portfolio", "Resume", "UserSkill"
        ])
    })

    it("removes the account and its records, and nobody else's", async () => {
        const alice = await register("alice")
        const bob = await register("bob")
        await giveRecords(alice)
        await giveRecords(bob)

        const response = await remove(alice, { password: "Str0ng!pass" })

        expect(response.status).toBe(204)
        expect(response.headers["set-cookie"][0]).toMatch(/^token=;/)
        expect(await recordsOf(alice)).toBe(0)
        expect(await recordsOf(bob)).toBe(7)
        expect((await me(alice)).status).toBe(401)
        expect((await request(app).post("/api/auth/login").send({ email: alice.email, password: "Str0ng!pass" })).status).toBe(400)
        expect((await me(bob)).status).toBe(200)
    })

    it.each([ {}, { password: "wrong" }, { password: { $ne: "" } } ])("changes nothing for %p", async (body) => {
        const alice = await register("alice")
        await giveRecords(alice)

        expect((await remove(alice, body)).status).toBe(400)
        expect(await recordsOf(alice)).toBe(7)
        expect((await me(alice)).status).toBe(200)
    })

    it("needs a signed-in user", async () => {
        expect((await request(app).delete("/api/auth/account").send({ password: "x" })).status).toBe(401)
    })
})

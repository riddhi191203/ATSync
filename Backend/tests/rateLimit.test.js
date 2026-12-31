process.env.AI_RATE_LIMIT = "3"
process.env.AUTH_RATE_LIMIT = "2"
process.env.JWT_SECRET = "test-secret"
process.env.CLIENT_URL = "https://app.example.com"

jest.mock("../src/middlewares/auth.middleware", () => ({
    authUser: (req, res, next) => {
        req.user = { id: req.get("x-user") || "u1" }
        next()
    }
}))
jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))
jest.mock("../src/models/interviewReport.model", () => ({ create: jest.fn(), findOne: jest.fn(), find: jest.fn() }))

const request = require("supertest")
const app = require("../src/app")

const askAi = (user) => request(app).post("/api/interview").set("x-user", user).field("selfDescription", "I code")

describe("AI rate limit", () => {
    it("stops a user after their hourly budget", async () => {
        const statuses = []
        for (let i = 0; i < 5; i++) statuses.push((await askAi("heavy-user")).status)
        expect(statuses.slice(0, 3)).not.toContain(429)
        expect(statuses.slice(3)).toEqual([429, 429])
    })

    it("does not punish other users for one person's requests", async () => {
        const res = await askAi("another-user")
        expect(res.status).not.toBe(429)
    })
})

describe("login rate limit", () => {
    it("slows down repeated login attempts", async () => {
        const send = () => request(app).post("/api/auth/login").send({})
        const first = await send()
        await send()
        const third = await send()
        expect(first.status).not.toBe(429)
        expect(third.status).toBe(429)
    })
})

describe("login limit behind a shared address", () => {
    const login = (email) => request(app).post("/api/auth/login").set("x-forwarded-for", "5.5.5.5").send({ email })

    it("counts each account on its own, ignoring letter case", async () => {
        const statuses = []
        for (const email of [ "a@example.com", "A@example.com", "a@example.com", "b@example.com" ]) {
            statuses.push((await login(email)).status)
        }
        expect(statuses).toEqual([ 400, 400, 429, 400 ])
    })
})

describe("cookie and caching behind the web app's proxy", () => {
    const logout = (headers) => request(app).post("/api/auth/logout").set(headers)

    it("keeps the cookie to this site when the request came through the proxy", async () => {
        const res = await logout({ origin: "http://localhost:5173" })
        expect(res.headers["cache-control"]).toBe("private, no-store")

        const proxied = await logout({ origin: "https://app.example.com", "x-forwarded-host": "app.example.com" })
        const direct = await logout({ origin: "https://app.example.com" })
        for (const [ response, sameSite ] of [ [ proxied, "Lax" ], [ direct, "None" ] ]) {
            expect(response.status).toBe(200)
            expect(response.headers["set-cookie"][0]).toContain(`SameSite=${sameSite}`)
        }
    })
})

describe("login input check", () => {
    it("refuses a non-text email (NoSQL injection attempt)", async () => {
        const res = await request(app).post("/api/auth/login").set("x-forwarded-for", "9.9.9.9").send({ email: { $ne: null }, password: "x" })
        expect(res.status).toBe(400)
    })
})

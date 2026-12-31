process.env.JWT_SECRET = "test-secret"
process.env.CLIENT_URL = "https://app-name.vercel.app"
process.env.AUTH_RATE_LIMIT = "1000"

jest.mock("../src/models/blacklist.model", () => ({ findOne: jest.fn(), create: jest.fn() }))
jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const app = require("../src/app")
const blacklist = require("../src/models/blacklist.model")

beforeEach(() => jest.clearAllMocks())

describe("CORS", () => {
    const preflight = (origin) => request(app).options("/api/interview").set("Origin", origin).set("Access-Control-Request-Method", "POST")

    it("allows the configured web app", async () => {
        const res = await preflight("https://app-name.vercel.app")
        expect(res.headers["access-control-allow-origin"]).toBe("https://app-name.vercel.app")
    })

    it.each([ "https://someone-else.vercel.app", "https://app-name-evil.vercel.app" ])("refuses %s", async (origin) => {
        const res = await preflight(origin)
        expect(res.status).toBe(403)
        expect(res.headers["access-control-allow-origin"]).toBeUndefined()
    })
})

describe("bad request bodies", () => {
    it.each([ "login", "register", "forgot-password", "reset-password" ])("answers 400 to %s with no body", async (route) => {
        const res = await request(app).post(`/api/auth/${route}`)
        expect(res.status).toBe(400)
    })

    it("answers 400 to broken JSON, readable by the web app", async () => {
        const res = await request(app).post("/api/auth/login")
            .set("Origin", "https://app-name.vercel.app")
            .set("Content-Type", "application/json")
            .send("{bad")
        expect(res.status).toBe(400)
        expect(res.headers["access-control-allow-origin"]).toBe("https://app-name.vercel.app")
    })
})

describe("logout", () => {
    const logout = (token) => request(app).post("/api/auth/logout").set("Authorization", `Bearer ${token}`)

    it("blocks a real token until it expires", async () => {
        const token = jwt.sign({ id: "u1" }, process.env.JWT_SECRET, { expiresIn: "1d" })
        await logout(token)
        expect(blacklist.create).toHaveBeenCalledWith({ token, expiresAt: expect.any(Date) })
    })

    it("stores nothing for a made-up token", async () => {
        const res = await logout("junk")
        expect(res.status).toBe(200)
        expect(blacklist.create).not.toHaveBeenCalled()
    })
})

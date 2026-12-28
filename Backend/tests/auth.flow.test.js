process.env.JWT_SECRET = "test-secret"
process.env.CLIENT_URL = "https://app.example.com"
process.env.AUTH_RATE_LIMIT = "1000"

jest.mock("../src/models/user.model", () => ({ findOne: jest.fn(), findById: jest.fn(), create: jest.fn() }))
jest.mock("../src/models/blacklist.model", () => ({ findOne: jest.fn(), create: jest.fn() }))
jest.mock("../src/utils/mailer", () => ({ sendPasswordResetEmail: jest.fn().mockResolvedValue(true) }))
jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const app = require("../src/app")
const userModel = require("../src/models/user.model")
const mailer = require("../src/utils/mailer")

// findOne(...).collation(...) resolves to the given user (or null)
const findsUser = (user) => userModel.findOne.mockReturnValue({ collation: () => Promise.resolve(user) })

const validSignup = { username: "Jane Doe", email: "Jane@Example.com", password: "Str0ng!pass" }

beforeEach(() => jest.clearAllMocks())

describe("POST /api/auth/register", () => {
    it.each([
        [{ ...validSignup, email: "not-an-email" }, /valid email/i],
        [{ ...validSignup, password: "12345678" }, /password needs/i],
        [{ ...validSignup, username: "<b>x</b>" }, /name must be/i],
        [{ ...validSignup, email: { $ne: null } }, /valid email/i],
        [{ username: "Jane" }, /provide/i]
    ])("rejects bad input %#", async (body, message) => {
        const res = await request(app).post("/api/auth/register").send(body)
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(message)
        expect(userModel.create).not.toHaveBeenCalled()
    })

    it("refuses an email that already has an account", async () => {
        findsUser({ _id: "u1" })
        const res = await request(app).post("/api/auth/register").send(validSignup)
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/already exists/i)
    })

    it("stores the email in lowercase and never stores the plain password", async () => {
        findsUser(null)
        userModel.create.mockImplementation(async (data) => ({ _id: "u1", ...data }))

        const res = await request(app).post("/api/auth/register").send(validSignup)

        expect(res.status).toBe(201)
        const saved = userModel.create.mock.calls[0][0]
        expect(saved.email).toBe("jane@example.com")
        expect(saved.password).not.toBe(validSignup.password)
        expect(await bcrypt.compare(validSignup.password, saved.password)).toBe(true)
    })
})

describe("POST /api/auth/forgot-password", () => {
    it("rejects an email that is not an email", async () => {
        const res = await request(app).post("/api/auth/forgot-password").send({ email: "nope" })
        expect(res.status).toBe(400)
    })

    it("gives the same answer for unknown emails and sends nothing", async () => {
        findsUser(null)
        const res = await request(app).post("/api/auth/forgot-password").send({ email: "ghost@example.com" })
        expect(res.status).toBe(200)
        expect(res.body.message).toMatch(/if an account exists/i)
        expect(mailer.sendPasswordResetEmail).not.toHaveBeenCalled()
    })

    it("emails the link and never hands the link or token back to the browser", async () => {
        findsUser({ _id: "507f1f77bcf86cd799439011", email: "jane@example.com", password: "hash" })

        const res = await request(app).post("/api/auth/forgot-password").send({ email: "jane@example.com" })

        expect(res.status).toBe(200)
        expect(res.body).toEqual({ message: expect.stringMatching(/if an account exists/i) })
        const [to, link] = mailer.sendPasswordResetEmail.mock.calls[0]
        expect(to).toBe("jane@example.com")
        expect(link).toMatch(/^https:\/\/app\.example\.com\/reset-password\/507f1f77bcf86cd799439011\//)
    })
})

describe("POST /api/auth/reset-password", () => {
    const userId = "507f1f77bcf86cd799439011"
    const makeUser = (hash = "old-hash") => ({ _id: userId, email: "jane@example.com", password: hash, save: jest.fn() })
    const tokenFor = (hash) => jwt.sign({ id: userId }, process.env.JWT_SECRET + hash, { expiresIn: "15m" })
    const reset = (body) => request(app).post("/api/auth/reset-password").send({ userId, ...body })

    it("rejects a weak new password", async () => {
        const res = await reset({ token: "x", newPassword: "weak" })
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/password needs/i)
    })

    it("rejects a made-up token", async () => {
        userModel.findById.mockResolvedValue(makeUser())
        const res = await reset({ token: "not-a-token", newPassword: "Str0ng!pass" })
        expect(res.status).toBe(400)
    })

    it("changes the password with a valid token", async () => {
        const user = makeUser()
        userModel.findById.mockResolvedValue(user)
        const res = await reset({ token: tokenFor("old-hash"), newPassword: "Str0ng!pass" })
        expect(res.status).toBe(200)
        expect(user.save).toHaveBeenCalled()
        expect(await bcrypt.compare("Str0ng!pass", user.password)).toBe(true)
    })

    it("a link cannot be used twice, because the password hash it was signed with has changed", async () => {
        const oldToken = tokenFor("old-hash")
        userModel.findById.mockResolvedValue(makeUser("brand-new-hash"))
        const res = await reset({ token: oldToken, newPassword: "An0ther!pass" })
        expect(res.status).toBe(400)
    })

    it("answers 400, not a crash, for a user id that is not valid", async () => {
        const res = await request(app).post("/api/auth/reset-password").send({ userId: "zzz", token: "t", newPassword: "Str0ng!pass" })
        expect(res.status).toBe(400)
    })
})

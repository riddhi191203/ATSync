process.env.JWT_SECRET = "test-secret"
process.env.AI_RATE_LIMIT = "1000"
process.env.AUTH_RATE_LIMIT = "1000"

let mockPdfText = ""
jest.mock("pdf-parse", () => ({ PDFParse: class { getText() { return Promise.resolve({ text: mockPdfText }) } } }))
jest.mock("../src/models/user.model", () => ({ findById: jest.fn(), findOne: jest.fn() }))
jest.mock("../src/models/blacklist.model", () => ({ findOne: jest.fn(), create: jest.fn() }))
jest.mock("../src/models/interviewReport.model", () => ({ create: jest.fn(), find: jest.fn(), findOne: jest.fn() }))
jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const app = require("../src/app")
const userModel = require("../src/models/user.model")
const reportModel = require("../src/models/interviewReport.model")
const ai = require("../src/services/ai.service")
const { sendPasswordResetEmail } = require("../src/utils/mailer")

const userId = "507f1f77bcf86cd799439011"
const tokenWith = (claims) => jwt.sign({ id: userId, ...claims }, process.env.JWT_SECRET)
const userHas = (user) => userModel.findById.mockReturnValue({ select: () => Promise.resolve(user) })

beforeEach(() => {
    jest.clearAllMocks()
    userHas({ tokenVersion: 0 })
    reportModel.find.mockReturnValue({ sort: () => ({ select: () => Promise.resolve([]) }) })
})

describe("sessions after a password reset", () => {
    const list = (token) => request(app).get("/api/interview").set("Authorization", `Bearer ${token}`)

    it("keeps tokens issued before this feature, until a reset happens", async () => {
        expect((await list(tokenWith({}))).status).toBe(200)
    })

    it("refuses a token older than the last reset", async () => {
        userHas({ tokenVersion: 1 })
        expect((await list(tokenWith({ v: 0 }))).status).toBe(401)
        expect((await list(tokenWith({ v: 1 }))).status).toBe(200)
    })

    it("refuses a token for a deleted account", async () => {
        userHas(null)
        expect((await list(tokenWith({}))).status).toBe(401)
    })

    it("raises the version when the password is reset", async () => {
        const user = { _id: userId, password: "old-hash", tokenVersion: 2, save: jest.fn() }
        userModel.findById.mockResolvedValue(user)
        const token = jwt.sign({ id: userId }, process.env.JWT_SECRET + "old-hash")

        const res = await request(app).post("/api/auth/reset-password").send({ userId, token, newPassword: "Str0ng!pass" })

        expect(res.status).toBe(200)
        expect(user.tokenVersion).toBe(3)
    })
})

describe("sign-in tokens", () => {
    it("are never the same twice, so signing in right after signing out works", async () => {
        const bcrypt = require("bcryptjs")
        const user = { _id: userId, username: "Jane", email: "a@example.com", password: await bcrypt.hash("Str0ng!pass", 4) }
        userModel.findOne.mockReturnValue({ collation: () => Promise.resolve(user) })
        const login = () => request(app).post("/api/auth/login").send({ email: user.email, password: "Str0ng!pass" })

        const [ first, second ] = [ await login(), await login() ]

        expect(first.body.token).not.toBe(second.body.token)
    })
})

describe("input limits", () => {
    const analyse = () => request(app).post("/api/interview").set("Authorization", `Bearer ${tokenWith({})}`)
    const withPdf = () => analyse().field("jobDescription", "React developer")
        .attach("resume", Buffer.from("%PDF-1.4"), { filename: "cv.pdf", contentType: "application/pdf" })

    it.each([
        [ "a very long job description", () => analyse().field("jobDescription", "x".repeat(10001)).field("selfDescription", "I code") ],
        [ "a very long summary", () => analyse().field("jobDescription", "React").field("selfDescription", "x".repeat(5001)) ]
    ])("refuses %s", async (_, send) => {
        const res = await send()
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/too long/)
        expect(ai.generateInterviewReport).not.toHaveBeenCalled()
    })

    it.each([
        [ "a scanned PDF", "\n-- 1 of 2 --\n\n-- 2 of 2 --\n", /no readable text/ ],
        [ "a resume with far too much text", "word ".repeat(7000), /too long/ ]
    ])("refuses %s", async (_, text, message) => {
        mockPdfText = text
        const res = await withPdf()
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(message)
        expect(ai.generateInterviewReport).not.toHaveBeenCalled()
    })
})

describe("password reset link without mail settings", () => {
    it.each([ [ "production", false ], [ "development", true ] ])("in %s", async (env, logged) => {
        const before = process.env.NODE_ENV
        process.env.NODE_ENV = env
        const output = []
        const log = jest.spyOn(console, "log").mockImplementation((line) => output.push(line))
        const error = jest.spyOn(console, "error").mockImplementation((line) => output.push(line))

        await sendPasswordResetEmail("a@example.com", "https://x/reset-password/secret-token")

        expect(output.join(" ").includes("secret-token")).toBe(logged)
        process.env.NODE_ENV = before
        log.mockRestore()
        error.mockRestore()
    })
})

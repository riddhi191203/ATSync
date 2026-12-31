process.env.AI_RATE_LIMIT = "1000"
process.env.JWT_SECRET = "test-secret"

const OWNER_ID = "507f1f77bcf86cd799439011"

jest.mock("../src/middlewares/auth.middleware", () => ({
    authUser: (req, res, next) => {
        if (req.get("authorization") !== "Bearer test") {
            return res.status(401).json({ message: "Token not provided." })
        }
        req.user = { id: "507f1f77bcf86cd799439011" }
        next()
    }
}))

jest.mock("../src/services/ai.service", () => ({
    generateInterviewReport: jest.fn(),
    generateResumePdf: jest.fn(),
    closeBrowser: jest.fn()
}))

jest.mock("../src/models/interviewReport.model", () => ({
    create: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn()
}))

jest.mock("pdf-parse", () => ({
    PDFParse: class {
        getText() {
            return Promise.resolve({ text: "Jane Doe - React developer" })
        }
    }
}))

const request = require("supertest")
const mongoose = require("mongoose")
const app = require("../src/app")
const ai = require("../src/services/ai.service")
const reportModel = require("../src/models/interviewReport.model")
const { AiUnavailableError } = require("../src/utils/retry")

const pdf = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n")
const post = () => request(app).post("/api/interview").set("Authorization", "Bearer test")

beforeEach(() => {
    jest.clearAllMocks()
})

describe("POST /api/interview", () => {
    it("rejects requests without a token", async () => {
        const res = await request(app).post("/api/interview")
        expect(res.status).toBe(401)
    })

    it("needs a job description", async () => {
        const res = await post().field("selfDescription", "I build web apps")
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/job description/i)
    })

    it("needs a resume or a summary", async () => {
        const res = await post().field("jobDescription", "React developer")
        expect(res.status).toBe(400)
    })

    it("refuses a file that is not a PDF", async () => {
        const res = await post()
            .field("jobDescription", "React developer")
            .attach("resume", Buffer.from("hello"), { filename: "resume.txt", contentType: "text/plain" })
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/pdf/i)
    })

    it("refuses a fake PDF that only has a .pdf name", async () => {
        const res = await post()
            .field("jobDescription", "React developer")
            .attach("resume", Buffer.from("not really a pdf"), { filename: "resume.pdf", contentType: "application/pdf" })
        expect(res.status).toBe(400)
    })

    it("refuses files bigger than 5 MB", async () => {
        const big = Buffer.concat([pdf, Buffer.alloc(5 * 1024 * 1024 + 10)])
        const res = await post()
            .field("jobDescription", "React developer")
            .attach("resume", big, { filename: "resume.pdf", contentType: "application/pdf" })
        expect(res.status).toBe(413)
    })

    it("creates a report for a valid PDF", async () => {
        ai.generateInterviewReport.mockResolvedValue({ title: "React Developer", matchScore: 82 })
        reportModel.create.mockImplementation(async (data) => ({ _id: "r1", ...data }))

        const res = await post()
            .field("jobDescription", "React developer")
            .attach("resume", pdf, { filename: "resume.pdf", contentType: "application/pdf" })

        expect(res.status).toBe(201)
        expect(res.body.interviewReport.matchScore).toBe(82)
        expect(ai.generateInterviewReport).toHaveBeenCalledWith(expect.objectContaining({ resume: "Jane Doe - React developer" }))
        expect(reportModel.create).toHaveBeenCalledWith(expect.objectContaining({ user: OWNER_ID }))
    })

    it("answers 503 with a friendly message when the AI is down", async () => {
        ai.generateInterviewReport.mockRejectedValue(new AiUnavailableError())

        const res = await post().field("jobDescription", "React developer").field("selfDescription", "I code")

        expect(res.status).toBe(503)
        expect(res.headers["retry-after"]).toBeDefined()
        expect(res.body.message).toMatch(/try again/i)
    })
})

describe("POST /api/interview/resume/pdf/:id", () => {
    const pdfRequest = (id) => request(app).post(`/api/interview/resume/pdf/${id}`).set("Authorization", "Bearer test")

    it("looks the report up by owner, so other users' reports are not found", async () => {
        reportModel.findOne.mockResolvedValue(null)

        const res = await pdfRequest("507f1f77bcf86cd799439099")

        expect(res.status).toBe(404)
        expect(reportModel.findOne).toHaveBeenCalledWith({ _id: "507f1f77bcf86cd799439099", user: OWNER_ID })
        expect(ai.generateResumePdf).not.toHaveBeenCalled()
    })

    it("answers 404 for an id that is not valid", async () => {
        const res = await pdfRequest("not-an-id")
        expect(res.status).toBe(404)
    })
})

describe("health check", () => {
    it("answers ok when the database is connected", async () => {
        mongoose.connection.readyState = 1
        const res = await request(app).get("/health")
        expect(res.body).toEqual({ status: "ok" })
        mongoose.connection.readyState = 0
    })

    it("answers 503 when the database is not connected", async () => {
        const res = await request(app).get("/health")
        expect(res.status).toBe(503)
    })
})

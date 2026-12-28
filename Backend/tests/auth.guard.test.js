process.env.JWT_SECRET = "test-secret"

jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const app = require("../src/app")

describe("route protection", () => {
    it("blocks the report list without a token", async () => {
        const res = await request(app).get("/api/interview")
        expect(res.status).toBe(401)
    })

    it("blocks the PDF route without a token", async () => {
        const res = await request(app).post("/api/interview/resume/pdf/507f1f77bcf86cd799439011")
        expect(res.status).toBe(401)
    })

    it("refuses requests from unknown websites (CORS)", async () => {
        const res = await request(app).get("/api/interview").set("Origin", "https://evil.example.com")
        expect(res.status).toBe(403)
    })
})

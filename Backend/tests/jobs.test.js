process.env.JWT_SECRET = "test-secret"
process.env.JOBS_RATE_LIMIT = "1000"

jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))
// Who the user is does not matter here, so no database is needed.
jest.mock("../src/middlewares/auth.middleware", () => ({
    authUser: (req, res, next) => (req.headers.authorization ? (req.user = { id: "u1" }, next()) : res.status(401).json({ message: "Token not provided." }))
}))

const request = require("supertest")
const app = require("../src/app")
const { clearJobCache } = require("../src/services/jobs.service")

const soon = () => Math.floor(Date.now() / 1000) + 86400
const listing = (id, extra = {}) => ({
    guid: `https://himalayas.app/jobs/${id}`, applicationLink: `https://himalayas.app/jobs/${id}?utm_source=api`,
    title: `Job ${id}`, companyName: "Initech", pubDate: 1798680000, expiryDate: soon(), ...extra
})
const himalayas = (jobs, totalCount = jobs.length) => jest.spyOn(global, "fetch").mockImplementation(async () => Response.json({ jobs, totalCount }))
const search = (query = {}) => request(app).get("/api/v1/jobs/search").query(query).set("Authorization", "Bearer t")
const asked = (call) => Object.fromEntries(new URL(call.mock.calls[0][0]).searchParams)

beforeEach(() => {
    jest.restoreAllMocks()
    clearJobCache()
})

describe("job search", () => {
    it("asks for jobs restricted to India, newest first, by default", async () => {
        const call = himalayas([ listing("a") ], 45)

        const { body } = await search()

        expect(new URL(call.mock.calls[0][0]).origin).toBe("https://himalayas.app")
        expect(asked(call)).toEqual({ country: "IN", sort: "recent", page: "1", exclude_worldwide: "true" })
        expect(body).toMatchObject({ total: 45, page: 1, hasMore: true })
        expect(body.jobs[0]).toMatchObject({ title: "Job a", company: "Initech", url: "https://himalayas.app/jobs/a?utm_source=api", minSalary: null })
        expect(body.jobs[0].postedAt).toBe(new Date(1798680000 * 1000).toISOString())
    })

    it("passes on the search, country and worldwide choice", async () => {
        const call = himalayas([])

        await search({ q: " react & node ", country: "US", worldwide: "true", page: "3" })

        expect(asked(call)).toEqual({ q: "react & node", country: "US", sort: "recent", page: "3" })
    })

    it("drops expired listings and links that are not Himalayas'", async () => {
        himalayas([
            listing("ok"),
            listing("old", { expiryDate: 1000 }),
            listing("script", { applicationLink: "javascript:alert(1)" }),
            listing("other", { applicationLink: "https://himalayas.app.evil.example/x" })
        ])

        const { body } = await search()

        expect(body.jobs.map((job) => job.title)).toEqual([ "Job ok" ])
    })

    it("asks once for the same search", async () => {
        const call = himalayas([ listing("a") ])

        await search({ q: "react" })
        await search({ q: "react" })

        expect(call).toHaveBeenCalledTimes(1)
    })

    it.each([ { country: "XX" }, { page: "0" }, { page: "51" }, { page: "two" }, { q: "x".repeat(101) }, { q: [ "a", "b" ] }, { worldwide: "yes" } ])("asks Himalayas nothing for %p", async (query) => {
        const call = himalayas([])
        expect((await search(query)).status).toBe(400)
        expect(call).not.toHaveBeenCalled()
    })

    it.each([ 429, 404, 500 ])("answers their %i with 503 and does not keep it", async (status) => {
        jest.spyOn(console, "error").mockImplementation(() => {})
        jest.spyOn(global, "fetch").mockResolvedValueOnce(new Response("{}", { status }))
        expect((await search()).status).toBe(503)

        jest.restoreAllMocks()
        himalayas([ listing("a") ])
        expect((await search()).status).toBe(200)
    })

    it("needs a signed-in user", async () => {
        expect((await request(app).get("/api/v1/jobs/search")).status).toBe(401)
    })
})

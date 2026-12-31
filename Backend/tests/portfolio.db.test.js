process.env.JWT_SECRET = "test-secret"
process.env.GITHUB_RATE_LIMIT = "1000"

jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server-core")
const app = require("../src/app")
const userModel = require("../src/models/user.model")
const portfolioModel = require("../src/models/portfolio.model")

let database, alice, bob

const signUp = async (name) => {
    const user = await userModel.create({ username: name, email: `${name}@example.com`, password: "x" })
    return { id: user._id, token: jwt.sign({ id: user._id }, process.env.JWT_SECRET) }
}
const as = ({ token }) => Object.fromEntries([ "get", "post", "put", "patch", "delete" ].map((method) =>
    [ method, (url) => request(app)[method](url).set("Authorization", `Bearer ${token}`) ]))

const URL = "/api/v1/portfolio"
const repo = (id, extra = {}) => ({ id, name: `repo-${id}`, html_url: `https://github.com/dev/repo-${id}`, stargazers_count: 2, ...extra })
const github = (repos) => jest.spyOn(global, "fetch").mockImplementation(async () => Response.json(repos))

beforeAll(async () => {
    database = await MongoMemoryServer.create()
    await mongoose.connect(database.getUri())
}, 300000)

afterAll(async () => {
    await mongoose.disconnect()
    await database.stop()
})

beforeEach(async () => {
    jest.restoreAllMocks()
    await mongoose.connection.db.dropDatabase()
    await portfolioModel.syncIndexes()
    alice = await signUp("alice")
    bob = await signUp("bob")
})

const connect = (user, username = "dev") => as(user).put(`${URL}/github`).send({ username })

describe("portfolio from GitHub", () => {
    it("stores public repositories, keeping only web links", async () => {
        const call = github([ repo(1, { homepage: "javascript:alert(1)", description: null }), repo(2, { homepage: "https://example.com" }) ])

        const { portfolio } = (await connect(alice)).body

        expect(call.mock.calls[0][0]).toBe("https://api.github.com/users/dev/repos?type=owner&sort=pushed&per_page=100")
        expect(portfolio.projects.map((p) => p.homepage)).toEqual([ "", "https://example.com" ])
        expect(portfolio.projects[0]).toMatchObject({ name: "repo-1", description: "", stars: 2, featured: false })
    })

    it("keeps the user's additions across a sync", async () => {
        github([ repo(1), repo(2) ])
        await connect(alice)
        await as(alice).patch(`${URL}/projects/2`).send({ featured: true, summary: "I built the search." })
        github([ repo(2, { stargazers_count: 9 }), repo(3) ])

        const { portfolio } = (await as(alice).post(`${URL}/sync`)).body

        expect(portfolio.projects.map((p) => p.repoId)).toEqual([ 2, 3 ])
        expect(portfolio.projects[0]).toMatchObject({ stars: 9, featured: true, summary: "I built the search." })
    })

    it.each([ "", "a/b", "../users", "a--b", "-a", "x".repeat(40), { $ne: "" } ])("asks GitHub nothing for the name %p", async (username) => {
        const call = github([])
        expect((await connect(alice, username)).status).toBe(400)
        expect(call).not.toHaveBeenCalled()
    })

    it.each([ [ 404, 404 ], [ 403, 503 ], [ 429, 503 ], [ 500, 503 ] ])("answers GitHub's %i with %i and saves nothing", async (theirs, ours) => {
        jest.spyOn(console, "error").mockImplementation(() => {})
        jest.spyOn(global, "fetch").mockResolvedValue(new Response("{}", { status: theirs }))

        expect((await connect(alice)).status).toBe(ours)
        expect(await portfolioModel.countDocuments()).toBe(0)
    })

    it("features at most six, and checks what is sent", async () => {
        github([ 1, 2, 3, 4, 5, 6, 7 ].map((id) => repo(id)))
        await connect(alice)
        const patch = (id, body) => as(alice).patch(`${URL}/projects/${id}`).send(body)

        for (let id = 1; id <= 6; id++) expect((await patch(id, { featured: true })).status).toBe(200)
        expect((await patch(7, { featured: true })).status).toBe(409)
        expect((await patch(1, { summary: "x".repeat(501) })).status).toBe(400)
        expect((await patch(1, { featured: "yes" })).status).toBe(400)
        expect((await patch(99, { featured: true })).status).toBe(404)
    })

    it("keeps each user's portfolio to themselves", async () => {
        github([ repo(1) ])
        await connect(alice)

        expect((await as(bob).get(URL)).body.portfolio).toBeNull()
        expect((await as(bob).patch(`${URL}/projects/1`).send({ featured: true })).status).toBe(404)
        expect((await as(bob).post(`${URL}/sync`)).status).toBe(404)
        await as(bob).delete(URL)
        expect((await as(alice).get(URL)).body.portfolio.projects).toHaveLength(1)
        await as(alice).delete(URL)
        expect((await as(alice).get(URL)).body.portfolio).toBeNull()
    })
})

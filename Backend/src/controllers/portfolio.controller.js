const portfolioModel = require("../models/portfolio.model")
const { fetchRepos, GithubError } = require("../services/github.service")

const MAX_SUMMARY = 500
const MAX_FEATURED = 6

const handle = (controller) => async (req, res) => {
    try {
        await controller(req, res)
    } catch (err) {
        if (err instanceof GithubError) return res.status(err.status).json({ message: err.message })
        throw err
    }
}

const notConnected = (res) => res.status(404).json({ message: "Connect your GitHub account first." })

/** Fetches the repositories again, keeping what the user added to each. */
const sync = async (userId, username) => {
    const repos = await fetchRepos(username)
    const existing = await portfolioModel.findOne({ user: userId })
    const added = new Map((existing?.projects ?? []).map((p) => [ p.repoId, { featured: p.featured, summary: p.summary } ]))

    return portfolioModel.findOneAndUpdate(
        { user: userId },
        { githubUsername: username, syncedAt: new Date(), projects: repos.map((repo) => ({ ...repo, ...added.get(repo.repoId) })) },
        { upsert: true, returnDocument: "after" }
    )
}

const getPortfolio = handle(async (req, res) => {
    res.json({ portfolio: await portfolioModel.findOne({ user: req.user.id }) })
})

const connect = handle(async (req, res) => {
    const username = typeof req.body.username === "string" ? req.body.username.trim() : ""
    res.json({ portfolio: await sync(req.user.id, username) })
})

const resync = handle(async (req, res) => {
    const existing = await portfolioModel.findOne({ user: req.user.id })
    if (!existing) return notConnected(res)
    res.json({ portfolio: await sync(req.user.id, existing.githubUsername) })
})

const updateProject = handle(async (req, res) => {
    const portfolio = await portfolioModel.findOne({ user: req.user.id })
    const project = portfolio?.projects.find((p) => String(p.repoId) === req.params.repoId)
    if (!project) return res.status(404).json({ message: "Project not found." })

    const { featured, summary } = req.body
    if (featured !== undefined) {
        if (typeof featured !== "boolean") return res.status(400).json({ message: "Featured must be true or false." })
        if (featured && !project.featured && portfolio.projects.filter((p) => p.featured).length >= MAX_FEATURED) {
            return res.status(409).json({ message: `You can feature up to ${MAX_FEATURED} projects.` })
        }
        project.featured = featured
    }
    if (summary !== undefined) {
        if (typeof summary !== "string" || summary.length > MAX_SUMMARY) {
            return res.status(400).json({ message: `A summary can be at most ${MAX_SUMMARY} characters.` })
        }
        project.summary = summary.trim()
    }

    await portfolio.save()
    res.json({ portfolio })
})

const disconnect = handle(async (req, res) => {
    await portfolioModel.deleteOne({ user: req.user.id })
    res.status(204).end()
})

module.exports = { getPortfolio, connect, resync, updateProject, disconnect, MAX_FEATURED }

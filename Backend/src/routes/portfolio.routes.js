const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { githubLimiter } = require("../middlewares/rateLimit.middleware")
const portfolio = require("../controllers/portfolio.controller")

const portfolioRouter = Router()
portfolioRouter.use(authUser)

portfolioRouter.get("/", portfolio.getPortfolio)
portfolioRouter.put("/github", githubLimiter, portfolio.connect)
portfolioRouter.post("/sync", githubLimiter, portfolio.resync)
portfolioRouter.patch("/projects/:repoId", portfolio.updateProject)
portfolioRouter.delete("/", portfolio.disconnect)

module.exports = portfolioRouter

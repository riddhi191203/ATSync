const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { jobsLimiter } = require("../middlewares/rateLimit.middleware")
const jobs = require("../controllers/jobs.controller")

const jobsRouter = Router()
jobsRouter.use(authUser)

jobsRouter.get("/search", jobsLimiter, jobs.search)

module.exports = jobsRouter

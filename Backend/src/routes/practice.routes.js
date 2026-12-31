const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { practiceLimiter } = require("../middlewares/rateLimit.middleware")
const practice = require("../controllers/practice.controller")

const practiceRouter = Router()
practiceRouter.use(authUser)

practiceRouter.get("/", practice.listSessions)
practiceRouter.post("/", practiceLimiter, practice.createSession)
practiceRouter.get("/:sessionId", practice.getSession)
practiceRouter.put("/:sessionId/questions/:questionId/answer", practiceLimiter, practice.answerQuestion)
practiceRouter.delete("/:sessionId", practice.deleteSession)

module.exports = practiceRouter

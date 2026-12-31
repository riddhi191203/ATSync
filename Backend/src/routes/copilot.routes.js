const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { copilotLimiter } = require("../middlewares/rateLimit.middleware")
const copilot = require("../controllers/copilot.controller")

const copilotRouter = Router()
copilotRouter.use(authUser)

copilotRouter.get("/", copilot.overview)
copilotRouter.put("/goal", copilot.setGoal)
copilotRouter.post("/conversations", copilotLimiter, copilot.startConversation)
copilotRouter.get("/conversations/:conversationId", copilot.getConversation)
copilotRouter.post("/conversations/:conversationId/messages", copilotLimiter, copilot.sendMessage)
copilotRouter.delete("/conversations/:conversationId", copilot.deleteConversation)

module.exports = copilotRouter

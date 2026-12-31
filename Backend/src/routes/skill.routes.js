const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const skills = require("../controllers/skill.controller")

const skillRouter = Router()
skillRouter.use(authUser)

skillRouter.get("/", skills.listSkills)
skillRouter.post("/", skills.addSkill)
skillRouter.patch("/:skillId", skills.setLevel)
skillRouter.delete("/:skillId", skills.deleteSkill)

module.exports = skillRouter

const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const applications = require("../controllers/application.controller")

const applicationRouter = Router()
applicationRouter.use(authUser)

applicationRouter.get("/", applications.listApplications)
applicationRouter.post("/", applications.createApplication)
applicationRouter.get("/:applicationId", applications.getApplication)
applicationRouter.patch("/:applicationId", applications.updateApplication)
applicationRouter.delete("/:applicationId", applications.deleteApplication)

module.exports = applicationRouter

const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { uploadLimiter } = require("../middlewares/rateLimit.middleware")
const upload = require("../middlewares/file.middleware")
const resumes = require("../controllers/resume.controller")

const resumeRouter = Router()
resumeRouter.use(authUser)

// Parsing a PDF costs memory and time, so uploads have their own hourly budget.
const pdf = [ uploadLimiter, upload.single("resume") ]

resumeRouter.get("/", resumes.listResumes)
resumeRouter.post("/", pdf, resumes.createResume)
resumeRouter.get("/:resumeId", resumes.getResume)
resumeRouter.patch("/:resumeId", resumes.renameResume)
resumeRouter.delete("/:resumeId", resumes.deleteResume)
resumeRouter.post("/:resumeId/versions", pdf, resumes.addVersion)
resumeRouter.delete("/:resumeId/versions/:versionId", resumes.deleteVersion)

module.exports = resumeRouter

const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const mongoose = require("mongoose")

const app = express()

// Behind Render / Docker the real client IP is in X-Forwarded-For; rate limits need it.
app.set("trust proxy", 1)
const normalizeOrigin = (value = "") => value.trim().replace(/\/+$/, "").toLowerCase()
const allowedLocalOrigins = [ "http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:4173", "http://127.0.0.1:4173" ]
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => normalizeOrigin(origin))
    .concat(allowedLocalOrigins.map((origin) => normalizeOrigin(origin)))
    .filter(Boolean)

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true)
        }

        // Exact matches only. To use a preview deployment, add its URL to CLIENT_URL.
        const requestOrigin = normalizeOrigin(origin)
        if (allowedOrigins.includes(requestOrigin)) {
            return callback(null, true)
        }

        console.log("Blocked by CORS:", requestOrigin, "Allowed:", allowedOrigins)
        return callback(new Error("Not allowed by CORS"))
    },
    credentials: true
}))

// Parsed after CORS so the browser can read "bad request" answers too.
app.use(express.json())
app.use(cookieParser())
app.use((req, res, next) => {
    req.body ??= {}
    next()
})

// Answers are personal, so no proxy or browser may keep a copy.
app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "private, no-store")
    next()
})

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")
const resumeRouter = require("./routes/resume.routes")
const applicationRouter = require("./routes/application.routes")
const skillRouter = require("./routes/skill.routes")
const practiceRouter = require("./routes/practice.routes")
const copilotRouter = require("./routes/copilot.routes")
const portfolioRouter = require("./routes/portfolio.routes")
const jobsRouter = require("./routes/jobs.routes")
const { telegramWebhookMiddleware, webhookPath } = require("./bot/telegram.bot")
const { AiUnavailableError } = require("./utils/retry")


/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)
app.use("/api/v1/resumes", resumeRouter)
app.use("/api/v1/applications", applicationRouter)
app.use("/api/v1/skills", skillRouter)
app.use("/api/v1/interviews", practiceRouter)
app.use("/api/v1/copilot", copilotRouter)
app.use("/api/v1/portfolio", portfolioRouter)
app.use("/api/v1/jobs", jobsRouter)

if (telegramWebhookMiddleware) {
    app.post(webhookPath, telegramWebhookMiddleware)
}

app.get("/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1
    res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "database unavailable" })
})

app.use((err, req, res, next) => {
    if (err instanceof AiUnavailableError) {
        res.set("Retry-After", "30")
        return res.status(503).json({ message: err.message })
    }

    if (err?.code === "LIMIT_UNEXPECTED_FILE" || err?.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({ message: "Upload a single PDF file in the 'resume' field." })
    }

    if (err?.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
            message: "Resume file is too large. Maximum allowed size is 5 MB."
        })
    }

    if (err?.message === "Not allowed by CORS") {
        return res.status(403).json({
            message: "Request blocked by CORS policy."
        })
    }

    if (err?.type === "entity.parse.failed") {
        return res.status(400).json({ message: "The request body is not valid JSON." })
    }

    if (err?.type === "entity.too.large") {
        return res.status(413).json({ message: "The request is too large." })
    }

    console.error(err)
    return res.status(500).json({
        message: "Internal server error"
    })
})



module.exports = app

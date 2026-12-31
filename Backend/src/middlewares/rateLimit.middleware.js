const { rateLimit, ipKeyGenerator } = require("express-rate-limit")

const byUserOrIp = (req) => (req.user?.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip))

const tooMany = (message) => (req, res) => res.status(429).json({ message })

// Every AI call costs money, so each user gets a small hourly budget.
const aiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: Number(process.env.AI_RATE_LIMIT) || 10,
    keyGenerator: byUserOrIp,
    standardHeaders: true,
    legacyHeaders: false,
    handler: tooMany("You have reached the hourly limit for AI requests. Please try again later.")
})

// Slows down password guessing and sign-up spam.
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: Number(process.env.AUTH_RATE_LIMIT) || 30,
    keyGenerator: byUserOrIp,
    standardHeaders: true,
    legacyHeaders: false,
    handler: tooMany("Too many attempts. Please wait a few minutes and try again.")
})

const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: Number(process.env.UPLOAD_RATE_LIMIT) || 30,
    keyGenerator: byUserOrIp,
    standardHeaders: true,
    legacyHeaders: false,
    handler: tooMany("You have uploaded many files this hour. Please try again later.")
})

// Practice answers are small calls made many times over, so they have a budget of
// their own. Starting from a report's questions calls no AI and is not counted.
const practiceLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: Number(process.env.PRACTICE_RATE_LIMIT) || 30,
    keyGenerator: byUserOrIp,
    standardHeaders: true,
    legacyHeaders: false,
    skipFailedRequests: true,
    skip: (req) => req.method === "POST" && Boolean(req.body?.reportId),
    handler: tooMany("You have reached the hourly limit for practice. Please try again later.")
})

const copilotLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: Number(process.env.COPILOT_RATE_LIMIT) || 30,
    keyGenerator: byUserOrIp,
    standardHeaders: true,
    legacyHeaders: false,
    skipFailedRequests: true,
    handler: tooMany("You have reached the hourly limit for the Copilot. Please try again later.")
})

// GitHub limits requests per server, so no one user may use them all up.
const githubLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: Number(process.env.GITHUB_RATE_LIMIT) || 10,
    keyGenerator: byUserOrIp,
    standardHeaders: true,
    legacyHeaders: false,
    handler: tooMany("You have synced GitHub many times this hour. Please try again later.")
})

// Job searches share one outside service, so no one user may use it all up.
const jobsLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: Number(process.env.JOBS_RATE_LIMIT) || 100,
    keyGenerator: byUserOrIp,
    standardHeaders: true,
    legacyHeaders: false,
    handler: tooMany("You have searched many times this hour. Please try again later.")
})

module.exports = { jobsLimiter, githubLimiter, aiLimiter, authLimiter, uploadLimiter, practiceLimiter, copilotLimiter }

const { z } = require("zod")
const { searchJobs, JobsError, COUNTRIES } = require("../services/jobs.service")

const schema = z.object({
    q: z.string({ invalid_type_error: "Search for one thing at a time." }).trim().max(100, "A search can be at most 100 characters.").default(""),
    country: z.enum(COUNTRIES, { errorMap: () => ({ message: "That country is not supported." }) }).default("IN"),
    worldwide: z.enum([ "true", "false" ], { errorMap: () => ({ message: "Worldwide must be true or false." }) }).default("false"),
    page: z.coerce.number({ invalid_type_error: "Page must be a number." }).int("Page must be a whole number.").min(1, "Page must be at least 1.").max(50, "Narrow your search to see more.").default(1)
})

const search = async (req, res) => {
    const input = schema.safeParse(req.query)
    if (!input.success) return res.status(400).json({ message: input.error.issues[0].message })

    const { q, country, worldwide, page } = input.data
    try {
        res.json(await searchJobs({ query: q, country, worldwide: worldwide === "true", page }))
    } catch (err) {
        if (err instanceof JobsError) return res.status(err.status).json({ message: err.message })
        throw err
    }
}

module.exports = { search }

const mongoose = require("mongoose")
const { z } = require("zod")
const applicationModel = require("../models/application.model")
const resumeModel = require("../models/resume.model")
const interviewReportModel = require("../models/interviewReport.model")

const { STAGES } = applicationModel
const MAX_APPLICATIONS = 200

const text = (label, max) => z.string({ required_error: `${label} is required.`, invalid_type_error: `${label} must be text.` })
    .trim()
    .max(max, `${label} can be at most ${max} characters.`)

const schema = z.object({
    company: text("Company", 100).min(1, "Company is required."),
    jobTitle: text("Job title", 150).min(1, "Job title is required."),
    // Only web addresses: this is rendered as a link.
    jobUrl: text("Job link", 2000).refine((v) => !v || /^https?:\/\/\S+$/i.test(v), "The job link must start with http:// or https://."),
    jobDescription: text("Job description", 10000),
    notes: text("Notes", 5000),
    stage: z.enum(STAGES, { errorMap: () => ({ message: "Unknown stage." }) }),
    followUpAt: z.union([ z.literal(""), z.string().date() ], { errorMap: () => ({ message: "The follow-up date is not a valid date." }) }),
    resumeId: text("Resume", 24),
    reportId: text("Report", 24)
}).partial()

const createSchema = schema.required({ company: true, jobTitle: true })

class Rejected extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

const handle = (controller) => async (req, res) => {
    try {
        await controller(req, res)
    } catch (err) {
        if (err instanceof Rejected) return res.status(err.status).json({ message: err.message })
        if (err instanceof z.ZodError) return res.status(400).json({ message: err.issues[0].message })
        throw err
    }
}

/** The signed-in user's document with this id, or null. */
const own = (model, id, user) => (mongoose.Types.ObjectId.isValid(id) ? model.findOne({ _id: id, user }) : null)

const findApplication = async (req) => {
    const application = await own(applicationModel, req.params.applicationId, req.user.id)
    if (!application) throw new Rejected(404, "Application not found.")
    return application
}

/** Turns the checked input into stored fields. An empty string clears an optional one. */
const toFields = async ({ followUpAt, resumeId, reportId, ...fields }, user) => {
    if (followUpAt !== undefined) fields.followUpAt = followUpAt ? new Date(followUpAt) : null

    if (resumeId !== undefined) {
        const resume = resumeId ? await own(resumeModel, resumeId, user) : null
        if (resumeId && !resume) throw new Rejected(404, "Saved resume not found.")
        fields.resumeId = resume?._id ?? null
        fields.resumeName = resume?.name ?? null
    }

    if (reportId !== undefined) {
        const report = reportId ? await own(interviewReportModel, reportId, user) : null
        if (reportId && !report) throw new Rejected(404, "Report not found.")
        fields.reportId = report?._id ?? null
    }

    return fields
}

// The list leaves out the job description, which is only needed for one at a time.
const listApplications = handle(async (req, res) => {
    const applications = await applicationModel.find({ user: req.user.id }).sort({ updatedAt: -1 }).select("-jobDescription -__v")
    res.json({ applications })
})

const getApplication = handle(async (req, res) => {
    res.json({ application: await findApplication(req) })
})

const createApplication = handle(async (req, res) => {
    const input = createSchema.parse(req.body)

    if (await applicationModel.countDocuments({ user: req.user.id }) >= MAX_APPLICATIONS) {
        throw new Rejected(409, `You can track up to ${MAX_APPLICATIONS} applications. Delete some first.`)
    }

    const fields = await toFields(input, req.user.id)
    const application = await applicationModel.create({
        ...fields,
        user: req.user.id,
        stageHistory: [ { stage: fields.stage ?? "saved" } ]
    })
    res.status(201).json({ application })
})

const updateApplication = handle(async (req, res) => {
    const input = schema.parse(req.body)
    const application = await findApplication(req)
    const previous = application.stage

    application.set(await toFields(input, req.user.id))
    if (application.stage !== previous) application.stageHistory.push({ stage: application.stage })

    await application.save()
    res.json({ application })
})

const deleteApplication = handle(async (req, res) => {
    await (await findApplication(req)).deleteOne()
    res.status(204).end()
})

module.exports = { listApplications, getApplication, createApplication, updateApplication, deleteApplication, MAX_APPLICATIONS }

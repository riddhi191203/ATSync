const { InputError, isPdf, checkLength, readResumeText } = require("../utils/resumeInput")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const mongoose = require("mongoose")
const interviewReportModel = require("../models/interviewReport.model")
const resumeModel = require("../models/resume.model")
const { suggestImprovements } = require("../services/suggestion.service")
const applicationModel = require("../models/application.model")

function isPdfResumeFile(file) {
    if (!file || !file.buffer) {
        return false
    }

    // A real PDF always starts with "%PDF-", whatever the browser says it is.
    const hasPdfSignature = isPdf(file.buffer)
    const looksLikePdf =
        (file.mimetype || "").toLowerCase() === "application/pdf" ||
        (file.originalname || "").toLowerCase().endsWith(".pdf")

    return hasPdfSignature && looksLikePdf
}



/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {
    const resumeFile = req.file
    const asText = (value) => (typeof value === "string" ? value : "")
    const selfDescription = asText(req.body.selfDescription)
    const jobDescription = asText(req.body.jobDescription)
    const resumeId = asText(req.body.resumeId)

    if (!jobDescription.trim()) {
        return res.status(400).json({
            message: "Job description is required."
        })
    }

    if (resumeFile && resumeId) {
        return res.status(400).json({
            message: "Choose a saved resume or upload a file, not both."
        })
    }

    if (!resumeFile && !resumeId && !selfDescription.trim()) {
        return res.status(400).json({
            message: "Please upload a PDF resume or provide a candidate summary."
        })
    }

    if (resumeFile && !isPdfResumeFile(resumeFile)) {
        return res.status(400).json({
            message: "Only PDF resume files are supported."
        })
    }

    let resumeText = ""
    try {
        checkLength(jobDescription, "jobDescription", "The job description")
        checkLength(selfDescription, "selfDescription", "Your summary")
        if (resumeFile) resumeText = await readResumeText(resumeFile.buffer)
    } catch (err) {
        if (err instanceof InputError) {
            return res.status(400).json({ message: err.message })
        }
        throw err
    }

    // A saved resume: only the owner's, latest version unless one is named.
    let source = {}
    if (resumeId) {
        const saved = mongoose.Types.ObjectId.isValid(resumeId)
            ? await resumeModel.findOne({ _id: resumeId, user: req.user.id })
            : null
        const versionId = asText(req.body.resumeVersionId)
        const version = versionId
            ? saved?.versions.find((v) => String(v._id) === versionId)
            : saved?.versions.at(-1)

        if (!version) {
            return res.status(404).json({ message: "Saved resume not found." })
        }

        resumeText = version.text
        source = { resumeId: saved._id, resumeVersionId: version._id, resumeName: saved.name }
    }

    const roadmapDays = Number(req.body.roadmapDays)
    const technicalQuestionCount = Number(req.body.technicalQuestionCount)
    const behavioralQuestionCount = Number(req.body.behavioralQuestionCount)

    const interViewReportByAi = await generateInterviewReport({
        resume: resumeText,
        selfDescription,
        jobDescription,
        roadmapDays,
        technicalQuestionCount,
        behavioralQuestionCount
    })

    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        resume: resumeText,
        selfDescription,
        jobDescription,
        ...source,
        ...interViewReportByAi
    })

    res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport
    })

}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    if (!mongoose.Types.ObjectId.isValid(interviewId)) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/** 
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -preparationPlan.tasks -requirements.name -requirements.evidence -suggestions -scoreBreakdown")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params

    if (!mongoose.Types.ObjectId.isValid(interviewReportId)) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    // Only the owner may build a resume from a report.
    const interviewReport = await interviewReportModel.findOne({ _id: interviewReportId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)
}

/**
 * @description Suggest rewrites of the resume used for a report.
 */
async function suggestResumeController(req, res) {
    const { interviewId } = req.params
    const report = mongoose.Types.ObjectId.isValid(interviewId)
        ? await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })
        : null

    if (!report) {
        return res.status(404).json({ message: "Interview report not found." })
    }
    if (!report.resume?.trim()) {
        return res.status(400).json({ message: "This report was made without a resume, so there are no lines to improve." })
    }

    const { resume, selfDescription, jobDescription } = report
    const missing = report.requirements.filter((r) => !r.met).map((r) => r.name)
    const items = await suggestImprovements({ resume, selfDescription, jobDescription, missing })

    const updated = await interviewReportModel.findOneAndUpdate(
        { _id: report._id, user: req.user.id },
        { suggestions: { items } },
        { returnDocument: "after" }
    )
    res.json({ suggestions: updated.suggestions })
}

/**
 * @description Tick or untick one day of a report's preparation plan.
 */
async function setPlanDayController(req, res) {
    const { interviewId } = req.params
    const { day, done } = req.body

    if (!Number.isInteger(day) || typeof done !== "boolean") {
        return res.status(400).json({ message: "Send the day number and whether it is done." })
    }

    const report = mongoose.Types.ObjectId.isValid(interviewId)
        ? await interviewReportModel.findOneAndUpdate(
            { _id: interviewId, user: req.user.id, "preparationPlan.day": day },
            done ? { $addToSet: { completedDays: day } } : { $pull: { completedDays: day } },
            { returnDocument: "after" }
        )
        : null

    if (!report) {
        return res.status(404).json({ message: "That day is not in this report's plan." })
    }

    res.json({ completedDays: report.completedDays })
}

/**
 * @description Delete one of the signed-in user's reports.
 */
async function deleteInterviewReportController(req, res) {
    const { interviewId } = req.params

    const deleted = mongoose.Types.ObjectId.isValid(interviewId)
        ? await interviewReportModel.findOneAndDelete({ _id: interviewId, user: req.user.id })
        : null

    if (!deleted) {
        return res.status(404).json({ message: "Interview report not found." })
    }

    // A tracked application must not keep a link to a report that is gone.
    await applicationModel.updateMany({ user: req.user.id, reportId: deleted._id }, { reportId: null })

    res.status(204).end()
}

module.exports = { suggestResumeController, setPlanDayController, deleteInterviewReportController, generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }

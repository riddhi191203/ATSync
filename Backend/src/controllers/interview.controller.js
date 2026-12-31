const { InputError, isPdf, checkLength, readResumeText } = require("../utils/resumeInput")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const mongoose = require("mongoose")
const interviewReportModel = require("../models/interviewReport.model")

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

    if (!jobDescription.trim()) {
        return res.status(400).json({
            message: "Job description is required."
        })
    }

    if (!resumeFile && !selfDescription.trim()) {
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
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -preparationPlan -requirements -scoreBreakdown")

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

module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }

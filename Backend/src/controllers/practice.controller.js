const mongoose = require("mongoose")
const sessionModel = require("../models/interviewSession.model")
const interviewReportModel = require("../models/interviewReport.model")
const { generateQuestions, assessAnswer, QUESTIONS_PER_SESSION } = require("../services/practice.service")
const { RUBRIC } = require("../scoring/answerRubric")

const MAX_SESSIONS = 50
const TYPES = [ "technical", "behavioral", "mixed" ]
const MIN_ANSWER = 20
const MAX_ANSWER = 3000

const notFound = (res) => res.status(404).json({ message: "Practice session not found." })
const bad = (res, message) => res.status(400).json({ message })
const asText = (value) => (typeof value === "string" ? value.trim() : "")

const findOwn = (req) =>
    mongoose.Types.ObjectId.isValid(req.params.sessionId)
        ? sessionModel.findOne({ _id: req.params.sessionId, user: req.user.id })
        : null

/** What the browser gets: a sample answer stays hidden until the user has been assessed. */
const view = (session) => {
    const { questions, ...rest } = session.toObject()
    return {
        ...rest,
        questions: questions.map(({ sampleAnswer, ...q }) => (q.feedback ? { ...q, sampleAnswer } : q))
    }
}

/** Questions taken from a report, those not practised yet first. No AI call. */
const fromReport = async (report, type, user) => {
    const earlier = await sessionModel.find({ user, reportId: report._id }).select("questions.question")
    const used = new Set(earlier.flatMap((s) => s.questions.map((q) => q.question)))
    const pick = (kind, count) =>
        [ ...report[`${kind}Questions`] ]
            .sort((a, b) => used.has(a.question) - used.has(b.question))
            .slice(0, count)
            .map((q) => ({ question: q.question, intention: q.intention, kind, sampleAnswer: q.answer }))

    if (type !== "mixed") return pick(type, QUESTIONS_PER_SESSION)
    return [ ...pick("technical", 3), ...pick("behavioral", 2) ]
}

const listSessions = async (req, res) => {
    const sessions = await sessionModel.find({ user: req.user.id }).sort({ createdAt: -1 })
        .select("role type createdAt questions.feedback.score")

    res.json({
        rubric: RUBRIC,
        sessions: sessions.map(({ _id, role, type, createdAt, questions }) => {
            const scores = questions.map((q) => q.feedback?.score).filter((s) => s !== undefined)
            return {
                _id, role, type, createdAt,
                total: questions.length,
                answered: scores.length,
                averageScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null
            }
        })
    })
}

const createSession = async (req, res) => {
    const type = req.body.type ?? "mixed"
    if (!TYPES.includes(type)) return bad(res, "Unknown session type.")

    if (await sessionModel.countDocuments({ user: req.user.id }) >= MAX_SESSIONS) {
        return res.status(409).json({ message: `You can keep up to ${MAX_SESSIONS} practice sessions. Delete some first.` })
    }

    const { reportId } = req.body
    let fields

    if (reportId) {
        const report = mongoose.Types.ObjectId.isValid(reportId)
            ? await interviewReportModel.findOne({ _id: reportId, user: req.user.id })
            : null
        if (!report) return res.status(404).json({ message: "Report not found." })

        const questions = await fromReport(report, type, req.user.id)
        if (!questions.length) return bad(res, "That report has no questions of this type.")
        fields = { role: report.title, jobDescription: report.jobDescription, reportId: report._id, questions }
    } else {
        const role = asText(req.body.role)
        const jobDescription = asText(req.body.jobDescription)
        if (!role || role.length > 150) return bad(res, "Enter a role of 1 to 150 characters.")
        if (jobDescription.length > 10000) return bad(res, "The job description can be at most 10000 characters.")
        fields = { role, jobDescription, questions: await generateQuestions({ role, jobDescription, type }) }
    }

    const session = await sessionModel.create({ ...fields, type, user: req.user.id })
    res.status(201).json({ session: view(session), rubric: RUBRIC })
}

const getSession = async (req, res) => {
    const session = await findOwn(req)
    if (!session) return notFound(res)
    res.json({ session: view(session), rubric: RUBRIC })
}

const answerQuestion = async (req, res) => {
    const answer = asText(req.body.answer)
    if (answer.length < MIN_ANSWER) return bad(res, `Write at least ${MIN_ANSWER} characters.`)
    if (answer.length > MAX_ANSWER) return bad(res, `An answer can be at most ${MAX_ANSWER} characters.`)

    const session = await findOwn(req)
    const question = session?.questions.find((q) => String(q._id) === req.params.questionId)
    if (!question) return notFound(res)

    // Saved first, so nothing typed is lost if the assessment fails.
    question.answer = answer
    question.feedback = undefined
    await session.save()

    const feedback = await assessAnswer({ role: session.role, question: question.question, intention: question.intention, answer })

    // Only if the answer is still the one that was assessed.
    const updated = await sessionModel.findOneAndUpdate(
        { _id: session._id, user: req.user.id, questions: { $elemMatch: { _id: question._id, answer } } },
        { $set: { "questions.$.feedback": feedback } },
        { returnDocument: "after" }
    )
    if (!updated) return res.status(409).json({ message: "This answer changed while it was being assessed. Try again." })

    res.json({ session: view(updated) })
}

const deleteSession = async (req, res) => {
    const session = await findOwn(req)
    if (!session) return notFound(res)
    await session.deleteOne()
    res.status(204).end()
}

module.exports = { listSessions, createSession, getSession, answerQuestion, deleteSession, MAX_SESSIONS }

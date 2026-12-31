// What the Copilot may know: the signed-in user's own records, and nothing else.
// Every query below filters by that user, and the AI has no way to ask for more.
const userModel = require("../models/user.model")
const interviewReportModel = require("../models/interviewReport.model")
const applicationModel = require("../models/application.model")
const userSkillModel = require("../models/userSkill.model")
const resumeModel = require("../models/resume.model")
const sessionModel = require("../models/interviewSession.model")
const { RUBRIC } = require("../scoring/answerRubric")

const MAX_REPORTS = 5
const MAX_APPLICATIONS = 30
const MAX_SESSIONS = 5
const RESUME_CHARS = 4000

/** Takes email addresses and phone numbers out of free text before it leaves the server. */
const redact = (value) =>
    String(value || "")
        .replace(/[^\s@]+@[^\s@]+\.[a-z]{2,}/gi, "[email]")
        .replace(/\+?\d[\d ().-]{8,}\d/g, (match) => (match.replace(/\D/g, "").length >= 10 ? "[phone]" : match))

const oneLine = (value, max = 200) => redact(value).replace(/\s+/g, " ").trim().slice(0, max)
const day = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "none")

/**
 * The records as text, plus a table from each record's tag to a page in the app,
 * so an answer can only ever link to something that was really given to it.
 */
async function buildContext(userId) {
    const own = { user: userId }
    const [ user, reports, applications, skills, resume, sessions ] = await Promise.all([
        userModel.findById(userId).select("careerGoal"),
        interviewReportModel.find(own).sort({ createdAt: -1 }).limit(MAX_REPORTS)
            .select("title matchScore requirements preparationPlan.day completedDays createdAt"),
        applicationModel.find(own).sort({ updatedAt: -1 }).limit(MAX_APPLICATIONS).select("-jobDescription"),
        userSkillModel.find(own).sort({ name: 1 }),
        resumeModel.findOne(own).sort({ updatedAt: -1 }),
        sessionModel.find(own).sort({ createdAt: -1 }).limit(MAX_SESSIONS).select("role createdAt questions.feedback")
    ])

    const refs = new Map()
    const tag = (id, label, to) => {
        refs.set(id, { label, to })
        return `[${id}]`
    }
    const section = (heading, lines) => `${heading}:\n${lines.length ? lines.join("\n") : "none"}`

    const parts = [
        `Career goal: ${oneLine(user?.careerGoal, 500) || "not set"}`,
        section("Job analyses, newest first", reports.map((r, i) => {
            const missing = r.requirements.filter((q) => !q.met).map((q) => oneLine(q.name, 60))
            return `${tag(`R${i + 1}`, `Report: ${r.title}`, `/interview/${r._id}`)} ${oneLine(r.title)}; ${day(r.createdAt)}; match ${r.matchScore ?? "unknown"}%; `
                + `not shown in resume: ${missing.join(", ") || "nothing"}; preparation days done: ${r.completedDays.length} of ${r.preparationPlan.length}`
        })),
        section("Applications", applications.map((a, i) =>
            `${tag(`A${i + 1}`, `${a.jobTitle} at ${a.company}`, "/applications")} ${oneLine(a.jobTitle)} at ${oneLine(a.company)}; stage ${a.stage}; `
            + `follow up ${day(a.followUpAt)}; notes: ${oneLine(a.notes) || "none"}`)),
        section("Skills the user lists", skills.length
            ? [ `${tag("S1", "Your skills", "/skills")} ${skills.map((s) => oneLine(s.name, 60) + (s.level ? ` (${s.level})` : "")).join(", ")}` ]
            : []),
        section("Interview practice", sessions.map((s, i) => {
            const feedback = s.questions.map((q) => q.feedback).filter(Boolean)
            const average = (values) => (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)
            const scores = feedback.length
                ? RUBRIC.criteria.map((c) => `${c.label} ${average(feedback.map((f) => f.criteria.find((x) => x.id === c.id)?.points ?? 0))}/${RUBRIC.maxPoints}`).join(", ")
                : "no answers assessed"
            return `${tag(`P${i + 1}`, `Practice: ${s.role}`, `/practice/${s._id}`)} ${oneLine(s.role)}; ${day(s.createdAt)}; ${scores}`
        })),
        section("Latest saved resume", resume
            ? [ `${tag("V1", `Resume: ${resume.name}`, "/resumes")} ${redact(resume.versions.at(-1)?.text).slice(0, RESUME_CHARS)}` ]
            : [])
    ]

    return { text: parts.join("\n\n"), refs }
}

module.exports = { buildContext, redact }

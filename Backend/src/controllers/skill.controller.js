const mongoose = require("mongoose")
const userSkillModel = require("../models/userSkill.model")
const interviewReportModel = require("../models/interviewReport.model")

const { LEVELS, skillKey } = userSkillModel
const MAX_SKILLS = 200
const MAX_LISTED = 15

// Some reports written by an earlier version stored a field name or severity as a skill.
const NOT_A_SKILL = new Set([ "low", "medium", "high", "skill", "severity" ])

const notFound = (res) => res.status(404).json({ message: "Skill not found." })

const reportsOf = (user) => interviewReportModel.find({ user }).sort({ createdAt: -1 }).select("title requirements skillGaps")

/**
 * What the user's reports say, newest first: skills their resume showed, and ones
 * jobs asked for that it did not. Anything already in their list is left out.
 */
const fromReports = (reports, skills) => {
    const have = new Set(skills.map((skill) => skill.key))
    const shown = new Map()
    const gaps = new Map()

    for (const report of reports) {
        // Reports made before requirements were recorded only have a list of gaps.
        const asked = report.requirements?.length
            ? report.requirements
            : (report.skillGaps ?? []).map((gap) => ({ name: gap.skill, met: false }))
        const counted = new Set()

        for (const { name, met, evidence, importance } of asked) {
            const key = skillKey(name ?? "")
            if (!key || NOT_A_SKILL.has(key) || have.has(key) || counted.has(key)) continue
            counted.add(key)
            const from = { reportId: report._id, reportTitle: report.title }

            if (met) {
                if (!shown.has(key)) shown.set(key, { key, name, evidence, ...from })
            } else {
                const gap = gaps.get(key) ?? { key, name, reports: 0, required: 0, ...from }
                gap.reports += 1
                if (importance === "required") gap.required += 1
                gaps.set(key, gap)
            }
        }
    }

    return {
        suggestions: [ ...shown.values() ].slice(0, MAX_LISTED),
        // A skill shown by any resume is not reported as missing.
        gaps: [ ...gaps.values() ]
            .filter((gap) => !shown.has(gap.key))
            .sort((a, b) => b.required - a.required || b.reports - a.reports)
            .slice(0, MAX_LISTED)
    }
}

const listSkills = async (req, res) => {
    const [ skills, reports ] = await Promise.all([
        userSkillModel.find({ user: req.user.id }).sort({ name: 1 }).select("-__v"),
        reportsOf(req.user.id)
    ])
    res.json({ skills, ...fromReports(reports, skills) })
}

const addSkill = async (req, res) => {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : ""
    const level = req.body.level ?? ""
    const key = skillKey(name)

    if (!key || name.length > 60) return res.status(400).json({ message: "Give the skill a name of 1 to 60 characters." })
    if (!LEVELS.includes(level)) return res.status(400).json({ message: "Unknown level." })

    if (await userSkillModel.countDocuments({ user: req.user.id }) >= MAX_SKILLS) {
        return res.status(409).json({ message: `You can list up to ${MAX_SKILLS} skills.` })
    }

    // Evidence is read from the user's own report, never taken from the request.
    let source = {}
    const { reportId } = req.body
    if (reportId) {
        const report = mongoose.Types.ObjectId.isValid(reportId)
            ? await interviewReportModel.findOne({ _id: reportId, user: req.user.id }).select("requirements")
            : null
        const match = report?.requirements.find((r) => r.met && skillKey(r.name) === key)
        if (!match) return res.status(404).json({ message: "That report does not show this skill." })
        source = { source: "report", evidence: match.evidence, reportId: report._id }
    }

    try {
        const skill = await userSkillModel.create({ user: req.user.id, name, key, level, ...source })
        res.status(201).json({ skill })
    } catch (err) {
        if (err?.code === 11000) return res.status(409).json({ message: "That skill is already in your list." })
        throw err
    }
}

const setLevel = async (req, res) => {
    const { level } = req.body
    if (!LEVELS.includes(level)) return res.status(400).json({ message: "Unknown level." })

    const skill = mongoose.Types.ObjectId.isValid(req.params.skillId)
        ? await userSkillModel.findOneAndUpdate({ _id: req.params.skillId, user: req.user.id }, { level }, { returnDocument: "after" })
        : null
    if (!skill) return notFound(res)
    res.json({ skill })
}

const deleteSkill = async (req, res) => {
    const deleted = mongoose.Types.ObjectId.isValid(req.params.skillId)
        ? await userSkillModel.findOneAndDelete({ _id: req.params.skillId, user: req.user.id })
        : null
    if (!deleted) return notFound(res)
    res.status(204).end()
}

module.exports = { listSkills, addSkill, setLevel, deleteSkill }

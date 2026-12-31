const mongoose = require("mongoose")

const LEVELS = [ "", "beginner", "intermediate", "advanced" ]

const userSkillSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    name: { type: String, required: true },
    // The name reduced for comparison, so "Node.js" and "NodeJS" are one skill.
    key: { type: String, required: true },
    level: { type: String, enum: LEVELS, default: "" },
    // Where it came from. A skill from a report keeps the resume line that showed it.
    source: { type: String, enum: [ "manual", "report" ], default: "manual" },
    evidence: { type: String },
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewReport" }
}, {
    timestamps: true
})

userSkillSchema.index({ user: 1, key: 1 }, { unique: true })

// "+" and "#" are kept so that C, C++ and C# stay different.
const skillKey = (name) => String(name).toLowerCase().replace(/[^\p{L}\p{N}+#]/gu, "")

module.exports = mongoose.model("UserSkill", userSkillSchema)
module.exports.LEVELS = LEVELS
module.exports.skillKey = skillKey

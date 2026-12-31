const mongoose = require("mongoose")

const STAGES = [ "saved", "applied", "interview", "offer", "rejected", "withdrawn" ]

const applicationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    company: { type: String, required: true },
    jobTitle: { type: String, required: true },
    jobUrl: { type: String },
    jobDescription: { type: String },
    notes: { type: String },
    stage: { type: String, enum: STAGES, default: "saved" },
    // One entry per stage the application has been in, oldest first.
    stageHistory: [ { _id: false, stage: { type: String, enum: STAGES }, at: { type: Date, default: Date.now } } ],
    // A calendar day, stored as midnight UTC.
    followUpAt: { type: Date },
    // The name is copied so it still reads correctly if the resume is deleted.
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume" },
    resumeName: { type: String },
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewReport" }
}, {
    timestamps: true
})

applicationSchema.index({ user: 1, updatedAt: -1 })

module.exports = mongoose.model("Application", applicationSchema)
module.exports.STAGES = STAGES

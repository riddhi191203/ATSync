const mongoose = require("mongoose")

const feedbackSchema = new mongoose.Schema({
    criteria: [ { _id: false, id: String, points: Number, reason: String, quote: String } ],
    strengths: [ String ],
    improvements: [ String ],
    score: Number,
    rubricVersion: String,
    evaluatedAt: { type: Date, default: Date.now }
}, { _id: false })

const questionSchema = new mongoose.Schema({
    question: { type: String, required: true },
    intention: { type: String },
    kind: { type: String, enum: [ "technical", "behavioral" ] },
    // From the report; shown only once the user has answered.
    sampleAnswer: { type: String },
    answer: { type: String },
    feedback: feedbackSchema
})

const sessionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    role: { type: String, required: true },
    jobDescription: { type: String },
    type: { type: String, enum: [ "technical", "behavioral", "mixed" ], default: "mixed" },
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewReport" },
    questions: [ questionSchema ]
}, {
    timestamps: true
})

sessionSchema.index({ user: 1, createdAt: -1 })

module.exports = mongoose.model("InterviewSession", sessionSchema)

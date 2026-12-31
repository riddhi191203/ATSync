const mongoose = require('mongoose');


const technicalQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [ true, "Technical question is required" ]
    },
    intention: {
        type: String,
        required: [ true, "Intention is required" ]
    },
    answer: {
        type: String,
        required: [ true, "Answer is required" ]
    }
}, {
    _id: false
})

const behavioralQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [ true, "Technical question is required" ]
    },
    intention: {
        type: String,
        required: [ true, "Intention is required" ]
    },
    answer: {
        type: String,
        required: [ true, "Answer is required" ]
    }
}, {
    _id: false
})

const skillGapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: [ true, "Skill is required" ]
    },
    severity: {
        type: String,
        enum: [ "low", "medium", "high" ],
        required: [ true, "Severity is required" ]
    }
}, {
    _id: false
})

const preparationPlanSchema = new mongoose.Schema({
    day: {
        type: Number,
        required: [ true, "Day is required" ]
    },
    focus: {
        type: String,
        required: [ true, "Focus is required" ]
    },
    tasks: [ {
        type: String,
        required: [ true, "Task is required" ]
    } ]
})

const interviewReportSchema = new mongoose.Schema({
    jobDescription: {
        type: String,
        required: [ true, "Job description is required" ]
    },
    resume: {
        type: String,
    },
    selfDescription: {
        type: String,
    },
    matchScore: {
        type: Number,
        min: 0,
        max: 100,
    },
    // Set when a saved resume was used. The text is copied into `resume`, so the
    // report stays readable after that resume is changed or deleted.
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume" },
    resumeVersionId: { type: mongoose.Schema.Types.ObjectId },
    resumeName: { type: String },
    // Absent on reports made before the score had a method.
    scoreMethod: {
        type: String,
    },
    scoreBreakdown: [ {
        _id: false,
        id: String,
        label: String,
        detail: String,
        earned: Number,
        max: Number
    } ],
    requirements: [ {
        _id: false,
        name: String,
        importance: { type: String, enum: [ "required", "preferred" ] },
        met: Boolean,
        evidence: String
    } ],
    technicalQuestions: [ technicalQuestionSchema ],
    behavioralQuestions: [ behavioralQuestionSchema ],
    skillGaps: [ skillGapSchema ],
    preparationPlan: [ preparationPlanSchema ],
    // Rewrites of resume lines, made when the user asks for them.
    suggestions: {
        type: new mongoose.Schema({
            items: [ { _id: false, section: String, current: String, suggested: String, reason: String } ],
            createdAt: { type: Date, default: Date.now }
        }, { _id: false })
    },
    // Days of the plan the user has ticked off.
    completedDays: [ Number ],
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users"
    },
    title: {
        type: String,
        required: [ true, "Job title is required" ]
    }
}, {
    timestamps: true
})


const interviewReportModel = mongoose.model("InterviewReport", interviewReportSchema);

module.exports = interviewReportModel;  
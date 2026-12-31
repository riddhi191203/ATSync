const mongoose = require("mongoose")

// Only the extracted text is kept; the uploaded PDF itself is never stored.
const versionSchema = new mongoose.Schema({
    text: { type: String, required: true },
    fileName: { type: String },
    createdAt: { type: Date, default: Date.now }
})

const resumeSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    // Capped by the controller, so keeping them inside the document stays small.
    versions: [ versionSchema ]
}, {
    timestamps: true
})

resumeSchema.index({ user: 1, updatedAt: -1 })

module.exports = mongoose.model("Resume", resumeSchema)

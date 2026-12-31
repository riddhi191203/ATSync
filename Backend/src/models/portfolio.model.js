const mongoose = require("mongoose")

const projectSchema = new mongoose.Schema({
    repoId: { type: Number, required: true },
    name: String,
    description: String,
    url: String,
    homepage: String,
    language: String,
    topics: [ String ],
    stars: Number,
    forks: Number,
    isFork: Boolean,
    archived: Boolean,
    pushedAt: Date,
    // The user's own additions, kept across syncs.
    featured: { type: Boolean, default: false },
    summary: { type: String, default: "" }
}, { _id: false })

const portfolioSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true, unique: true },
    githubUsername: { type: String, required: true },
    syncedAt: { type: Date, required: true },
    projects: [ projectSchema ]
}, {
    timestamps: true
})

module.exports = mongoose.model("Portfolio", portfolioSchema)

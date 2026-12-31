const mongoose = require("mongoose")

const messageSchema = new mongoose.Schema({
    role: { type: String, enum: [ "user", "assistant" ], required: true },
    content: { type: String, required: true },
    // Assistant only: suggested next steps, and the user's records it drew on.
    actions: [ String ],
    sources: [ { _id: false, label: String, to: String } ],
    createdAt: { type: Date, default: Date.now }
})

const conversationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    title: { type: String, required: true },
    messages: [ messageSchema ]
}, {
    timestamps: true
})

conversationSchema.index({ user: 1, updatedAt: -1 })

module.exports = mongoose.model("Conversation", conversationSchema)

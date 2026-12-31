const mongoose = require("mongoose")


const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [ true, "username already taken" ],
        required: true,
    },

    email: {
        type: String,
        unique: [ true, "Account already exists with this email address" ],
        required: true,
    },

    password: {
        type: String,
        required: true
    },

    // Raised when the password changes; sign-in tokens carrying an older number stop working.
    tokenVersion: {
        type: Number,
        default: 0
    },

    // What the user says they are aiming for; used by the Career Copilot.
    careerGoal: {
        type: String
    },

    telegramId: {
        type: String,
        unique: true,
        sparse: true
    },

    telegramUsername: {
        type: String
    }
})

const userModel = mongoose.model("users", userSchema)

module.exports = userModel

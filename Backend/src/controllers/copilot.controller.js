const mongoose = require("mongoose")
const conversationModel = require("../models/conversation.model")
const userModel = require("../models/user.model")
const { buildContext } = require("../services/copilotContext")
const { reply } = require("../services/copilot.service")

const MAX_CONVERSATIONS = 20
const MAX_MESSAGES = 40
const MAX_MESSAGE = 1000
const MAX_GOAL = 500

const notFound = (res) => res.status(404).json({ message: "Conversation not found." })
const bad = (res, message) => res.status(400).json({ message })
const asText = (value) => (typeof value === "string" ? value.trim() : "")

const findOwn = (req) =>
    mongoose.Types.ObjectId.isValid(req.params.conversationId)
        ? conversationModel.findOne({ _id: req.params.conversationId, user: req.user.id })
        : null

/** The message, or null after answering with what is wrong with it. */
const messageFrom = (req, res) => {
    const message = asText(req.body.message)
    if (message && message.length <= MAX_MESSAGE) return message
    bad(res, `Write a message of 1 to ${MAX_MESSAGE} characters.`)
    return null
}

// Nothing is saved unless there is an answer, so a failure leaves no half exchange.
const exchange = async (userId, history, message) => {
    const context = await buildContext(userId)
    const answer = await reply({ context, history, message, today: new Date().toISOString().slice(0, 10) })
    return [ { role: "user", content: message }, { role: "assistant", ...answer } ]
}

const overview = async (req, res) => {
    const [ user, conversations ] = await Promise.all([
        userModel.findById(req.user.id).select("careerGoal"),
        conversationModel.find({ user: req.user.id }).sort({ updatedAt: -1 }).select("title updatedAt")
    ])
    res.json({ goal: user?.careerGoal ?? "", conversations })
}

const setGoal = async (req, res) => {
    if (typeof req.body.goal !== "string" || req.body.goal.length > MAX_GOAL) {
        return bad(res, `A goal can be at most ${MAX_GOAL} characters.`)
    }
    const goal = req.body.goal.trim()
    await userModel.updateOne({ _id: req.user.id }, { careerGoal: goal })
    res.json({ goal })
}

const startConversation = async (req, res) => {
    const message = messageFrom(req, res)
    if (message === null) return

    if (await conversationModel.countDocuments({ user: req.user.id }) >= MAX_CONVERSATIONS) {
        return res.status(409).json({ message: `You can keep up to ${MAX_CONVERSATIONS} conversations. Delete one first.` })
    }

    const conversation = await conversationModel.create({
        user: req.user.id,
        title: message.slice(0, 60),
        messages: await exchange(req.user.id, [], message)
    })
    res.status(201).json({ conversation })
}

const getConversation = async (req, res) => {
    const conversation = await findOwn(req)
    if (!conversation) return notFound(res)
    res.json({ conversation })
}

const sendMessage = async (req, res) => {
    const message = messageFrom(req, res)
    if (message === null) return

    const conversation = await findOwn(req)
    if (!conversation) return notFound(res)
    if (conversation.messages.length >= MAX_MESSAGES) {
        return res.status(409).json({ message: "This conversation is full. Start a new one." })
    }

    const added = await exchange(req.user.id, conversation.messages, message)
    const updated = await conversationModel.findOneAndUpdate(
        { _id: conversation._id, user: req.user.id },
        { $push: { messages: { $each: added } } },
        { returnDocument: "after" }
    )
    if (!updated) return notFound(res)
    res.json({ conversation: updated })
}

const deleteConversation = async (req, res) => {
    const conversation = await findOwn(req)
    if (!conversation) return notFound(res)
    await conversation.deleteOne()
    res.status(204).end()
}

module.exports = { overview, setGoal, startConversation, getConversation, sendMessage, deleteConversation }

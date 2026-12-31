const mongoose = require("mongoose")
const resumeModel = require("../models/resume.model")
const { InputError, isPdf, readResumeText } = require("../utils/resumeInput")

const MAX_RESUMES = 10
const MAX_VERSIONS = 10

const notFound = (res) => res.status(404).json({ message: "Resume not found." })

/** The signed-in user's resume, or null. Every lookup goes through the owner. */
const findOwn = (req) =>
    mongoose.Types.ObjectId.isValid(req.params.resumeId)
        ? resumeModel.findOne({ _id: req.params.resumeId, user: req.user.id })
        : null

const cleanName = (value) => {
    const name = typeof value === "string" ? value.trim() : ""
    if (!name || name.length > 60) throw new InputError("Give the resume a name of 1 to 60 characters.")
    return name
}

const versionFrom = async (file) => {
    if (!file) throw new InputError("Choose a PDF resume to upload.")
    if (!isPdf(file.buffer)) throw new InputError("Only PDF resume files are supported.")
    return { text: await readResumeText(file.buffer), fileName: file.originalname?.slice(0, 200) }
}

// The list never carries resume text; that is only sent for one resume at a time.
const summary = (resume) => ({
    _id: resume._id,
    name: resume.name,
    updatedAt: resume.updatedAt,
    versions: resume.versions.map(({ _id, fileName, createdAt }) => ({ _id, fileName, createdAt }))
})

// Turns problems with what the user sent into a 400 with a readable message.
const handle = (controller) => async (req, res) => {
    try {
        await controller(req, res)
    } catch (err) {
        if (err instanceof InputError) return res.status(400).json({ message: err.message })
        throw err
    }
}

const listResumes = handle(async (req, res) => {
    const resumes = await resumeModel.find({ user: req.user.id }).sort({ updatedAt: -1 }).select("-versions.text")
    res.json({ resumes: resumes.map(summary) })
})

const getResume = handle(async (req, res) => {
    const resume = await findOwn(req)
    if (!resume) return notFound(res)
    res.json({ resume })
})

const createResume = handle(async (req, res) => {
    const name = cleanName(req.body.name)

    if (await resumeModel.countDocuments({ user: req.user.id }) >= MAX_RESUMES) {
        return res.status(409).json({ message: `You can keep up to ${MAX_RESUMES} resumes. Delete one first.` })
    }

    const resume = await resumeModel.create({ user: req.user.id, name, versions: [ await versionFrom(req.file) ] })
    res.status(201).json({ resume: summary(resume) })
})

const addVersion = handle(async (req, res) => {
    const resume = await findOwn(req)
    if (!resume) return notFound(res)

    if (resume.versions.length >= MAX_VERSIONS) {
        return res.status(409).json({ message: `A resume can have up to ${MAX_VERSIONS} versions. Delete an old one first.` })
    }

    resume.versions.push(await versionFrom(req.file))
    await resume.save()
    res.status(201).json({ resume: summary(resume) })
})

const renameResume = handle(async (req, res) => {
    const resume = await findOwn(req)
    if (!resume) return notFound(res)

    resume.name = cleanName(req.body.name)
    await resume.save()
    res.json({ resume: summary(resume) })
})

const deleteResume = handle(async (req, res) => {
    const resume = await findOwn(req)
    if (!resume) return notFound(res)

    await resume.deleteOne()
    res.status(204).end()
})

const deleteVersion = handle(async (req, res) => {
    const resume = await findOwn(req)
    const version = resume?.versions.find((v) => String(v._id) === req.params.versionId)
    if (!version) return notFound(res)

    if (resume.versions.length === 1) {
        return res.status(409).json({ message: "This is the only version. Delete the whole resume instead." })
    }

    resume.versions.pull(version._id)
    await resume.save()
    res.json({ resume: summary(resume) })
})

module.exports = { listResumes, getResume, createResume, addVersion, renameResume, deleteResume, deleteVersion, MAX_RESUMES, MAX_VERSIONS }

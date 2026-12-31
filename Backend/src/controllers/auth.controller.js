const crypto = require("crypto")
const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")
const mongoose = require("mongoose")
const { isValidEmail, isValidName, normalizeEmail, passwordMessage } = require("../utils/validators")
const { sendPasswordResetEmail } = require("../utils/mailer")

// Emails are matched ignoring upper/lower case so "A@x.com" and "a@x.com" are one account.
const caseInsensitive = { locale: "en", strength: 2 }

const normalizeOrigin = (value = "") => value.trim().replace(/\/+$/, "").toLowerCase()
const isLocalOrigin = (origin = "") => {
    return origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1")
}
const getBearerToken = (authHeader = "") => {
    if (!authHeader || typeof authHeader !== "string") {
        return null
    }

    const [ scheme, token ] = authHeader.split(" ")
    if (scheme?.toLowerCase() !== "bearer" || !token) {
        return null
    }

    return token.trim()
}

const getCookieOptions = (req) => {
    const requestOrigin = normalizeOrigin(req.get("origin") || "")
    // Through the web app's own proxy the page and the API share an address.
    const isProxied = requestOrigin === `https://${normalizeOrigin(req.get("x-forwarded-host") || "")}`
    const isCrossSite = Boolean(requestOrigin) && !isLocalOrigin(requestOrigin) && !isProxied

    return {
        httpOnly: true,
        secure: isCrossSite || isProxied,
        sameSite: isCrossSite ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */
async function registerUserController(req, res) {

    const { username, email: rawEmail, password } = req.body

    if (!username || !rawEmail || !password) {
        return res.status(400).json({
            message: "Please provide username, email and password"
        })
    }

    if (!isValidName(username)) {
        return res.status(400).json({
            message: "Name must be 2-40 characters and use only letters, numbers, spaces and . _ ' -"
        })
    }

    if (!isValidEmail(rawEmail)) {
        return res.status(400).json({
            message: "Please enter a valid email address."
        })
    }

    const passwordIssue = passwordMessage(password)
    if (passwordIssue) {
        return res.status(400).json({ message: passwordIssue })
    }

    const email = normalizeEmail(rawEmail)

    const isUserAlreadyExists = await userModel.findOne({
        $or: [ { username: username.trim() }, { email } ]
    }).collation(caseInsensitive)

    if (isUserAlreadyExists) {
        return res.status(400).json({
            message: "Account already exists with this email address or username"
        })
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        username: username.trim(),
        email,
        password: hash
    })

    const token = jwt.sign(
        { id: user._id, username: user.username, v: user.tokenVersion || 0 },
        process.env.JWT_SECRET,
        { expiresIn: "1d", jwtid: crypto.randomUUID() }
    )

    res.cookie("token", token, getCookieOptions(req))


    res.status(201).json({
        message: "User registered successfully",
        token,
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}


/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {

    const { email, password } = req.body

    // Reject objects/arrays so the value can never be used as a database operator.
    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({
            message: "Email and password are required"
        })
    }

    const user = await userModel.findOne({ email: normalizeEmail(email) }).collation(caseInsensitive)

    if (!user) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token = jwt.sign(
        { id: user._id, username: user.username, v: user.tokenVersion || 0 },
        process.env.JWT_SECRET,
        { expiresIn: "1d", jwtid: crypto.randomUUID() }
    )

    res.cookie("token", token, getCookieOptions(req))
    res.status(200).json({
        message: "User loggedIn successfully.",
        token,
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}


/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
async function logoutUserController(req, res) {
    const token = req.cookies?.token || getBearerToken(req.get("authorization"))

    // Only tokens we issued and that still work need blocking. Storing anything
    // else would let a stranger fill the database.
    if (token) {
        let decoded = null
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET)
        } catch {
            // expired or forged: it cannot be used anyway
        }

        if (decoded) {
            await tokenBlacklistModel.create({ token, expiresAt: new Date(decoded.exp * 1000) })
        }
    }

    res.clearCookie("token", getCookieOptions(req))

    res.status(200).json({
        message: "User logged out successfully"
    })
}

/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */
async function getMeController(req, res) {

    const user = await userModel.findById(req.user.id)

    if (!user) {
        return res.status(401).json({
            message: "Account no longer exists."
        })
    }

    res.status(200).json({
        message: "User details fetched successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}

/**
 * @name forgotPasswordController
 * @description generate reset password token and link, expects email in request body
 * @access Public
 */
async function forgotPasswordController(req, res) {
    try {
        const { email } = req.body

        if (!isValidEmail(email)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            })
        }

        // The answer is always the same, so nobody can use this form to find out who has an account.
        const genericReply = {
            message: "If an account exists for this email, a password reset link has been sent."
        }

        const user = await userModel.findOne({ email: normalizeEmail(email) }).collation(caseInsensitive)
        if (!user) {
            return res.status(200).json(genericReply)
        }

        // Single-use token: it is signed with the current password hash, so it stops working once the password changes.
        const secret = process.env.JWT_SECRET + user.password
        const token = jwt.sign(
            { id: user._id, email: user.email },
            secret,
            { expiresIn: "15m" }
        )

        const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173").split(",")[0].trim().replace(/\/+$/, "")
        const resetLink = `${clientUrl}/reset-password/${user._id}/${token}`

        try {
            await sendPasswordResetEmail(user.email, resetLink)
        } catch (mailError) {
            console.error("Could not send reset email:", mailError.message)
        }

        return res.status(200).json(genericReply)
    } catch (err) {
        console.error(err)
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

/**
 * @name resetPasswordController
 * @description reset user password using token, expects userId, token, and newPassword in body
 * @access Public
 */
async function resetPasswordController(req, res) {
    try {
        const { userId, token, newPassword } = req.body

        if (!userId || !token || !newPassword) {
            return res.status(400).json({
                message: "Missing required fields (userId, token, newPassword)"
            })
        }

        const passwordIssue = passwordMessage(newPassword)
        if (passwordIssue) {
            return res.status(400).json({ message: passwordIssue })
        }

        const invalidLink = { message: "Invalid or expired password reset token" }

        if (typeof token !== "string" || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json(invalidLink)
        }

        const user = await userModel.findById(userId)
        if (!user) {
            return res.status(400).json(invalidLink)
        }

        // Verify token using the user's password hash in the secret
        const secret = process.env.JWT_SECRET + user.password
        try {
            jwt.verify(token, secret)
        } catch (err) {
            return res.status(400).json({
                message: "Invalid or expired password reset token"
            })
        }

        // Hash new password and update user record
        const hash = await bcrypt.hash(newPassword, 10)
        user.password = hash
        user.tokenVersion = (user.tokenVersion || 0) + 1
        await user.save()

        res.status(200).json({
            message: "Password reset successfully. You can now login with your new password."
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({
            message: "Internal server error"
        })
    }
}


/**
 * @name deleteAccountController
 * @description delete the signed-in user and every record they own, expects the password in the body
 * @access private
 */
async function deleteAccountController(req, res) {
    const { password } = req.body

    const user = await userModel.findById(req.user.id)
    // Asked for again, so that an open session alone cannot destroy an account.
    if (typeof password !== "string" || !user || !await bcrypt.compare(password, user.password)) {
        return res.status(400).json({ message: "That password is not correct." })
    }

    // Every collection with a `user` field holds that user's records, including ones added later.
    // The account goes last: if anything fails, signing in and trying again finishes the job.
    const owned = Object.values(mongoose.models).filter((model) => model.schema.path("user"))
    await Promise.all(owned.map((model) => model.deleteMany({ user: user._id })))
    await user.deleteOne()

    res.clearCookie("token", getCookieOptions(req))
    res.status(204).end()
}

module.exports = {
    deleteAccountController,
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController,
    forgotPasswordController,
    resetPasswordController
}

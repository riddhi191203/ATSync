const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")
const userModel = require("../models/user.model")

function getBearerToken(authHeader = "") {
    if (!authHeader || typeof authHeader !== "string") {
        return null
    }

    const [ scheme, token ] = authHeader.split(" ")
    if (scheme?.toLowerCase() !== "bearer" || !token) {
        return null
    }

    return token.trim()
}


async function authUser(req, res, next) {

    const token = req.cookies?.token || getBearerToken(req.get("authorization"))

    if (!token) {
        return res.status(401).json({
            message: "Token not provided."
        })
    }

    const isTokenBlacklisted = await tokenBlacklistModel.findOne({
        token
    })

    if (isTokenBlacklisted) {
        return res.status(401).json({
            message: "token is invalid"
        })
    }

    let decoded
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
        return res.status(401).json({
            message: "Invalid token."
        })
    }

    const user = await userModel.findById(decoded.id).select("tokenVersion")

    if (!user || (user.tokenVersion || 0) !== (decoded.v || 0)) {
        return res.status(401).json({
            message: "Your session has ended. Please sign in again."
        })
    }

    req.user = decoded
    next()
}


module.exports = { authUser }

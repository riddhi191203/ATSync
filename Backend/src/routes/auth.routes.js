const { Router } = require('express')
const authController = require("../controllers/auth.controller")
const { authLimiter } = require("../middlewares/rateLimit.middleware")
const authMiddleware = require("../middlewares/auth.middleware")

const authRouter = Router()

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access Public
 */
authRouter.post("/register", authLimiter, authController.registerUserController)


/**
 * @route POST /api/auth/login
 * @description login user with email and password
 * @access Public
 */
authRouter.post("/login", authLimiter, authController.loginUserController)


/**
 * @route POST /api/auth/logout
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
authRouter.post("/logout", authController.logoutUserController)


/**
 * @route GET /api/auth/get-me
 * @description get the current logged in user details
 * @access private
 */
authRouter.get("/get-me", authMiddleware.authUser, authController.getMeController)


/**
 * @route DELETE /api/auth/account
 * @description delete the account and everything saved in it
 * @access private
 */
authRouter.delete("/account", authMiddleware.authUser, authLimiter, authController.deleteAccountController)


/**
 * @route POST /api/auth/forgot-password
 * @description initiate forgot password request
 * @access public
 */
authRouter.post("/forgot-password", authLimiter, authController.forgotPasswordController)


/**
 * @route POST /api/auth/reset-password
 * @description reset user password using token
 * @access public
 */
authRouter.post("/reset-password", authLimiter, authController.resetPasswordController)


module.exports = authRouter
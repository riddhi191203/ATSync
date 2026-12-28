const nodemailer = require("nodemailer")

const isConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)

let transporter = null
const getTransporter = () => {
    if (!transporter) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        })
    }
    return transporter
}

/**
 * Emails the reset link. Without SMTP settings the link is only printed in the
 * server log (local development) and is never sent back to the browser.
 */
async function sendPasswordResetEmail(to, link) {
    if (!isConfigured()) {
        console.log(`[mail disabled] Password reset link for ${to}: ${link}`)
        return false
    }

    await getTransporter().sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to,
        subject: "Reset your ATSync password",
        text: `Use this link to choose a new password (valid for 15 minutes):\n\n${link}\n\nIf you did not ask for this, you can ignore this email.`,
        html: `<p>Use this link to choose a new password (valid for 15 minutes):</p><p><a href="${link}">Reset my password</a></p><p>If you did not ask for this, you can ignore this email.</p>`
    })
    return true
}

module.exports = { sendPasswordResetEmail, isConfigured }

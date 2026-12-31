// Sends over Brevo's HTTPS API (Render's free tier blocks SMTP ports).
const isConfigured = () => Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM)

/**
 * Emails the reset link. Without Brevo settings the link is printed in the server
 * log outside production and is never sent back to the browser.
 */
async function sendPasswordResetEmail(to, link) {
    if (!isConfigured()) {
        if (process.env.NODE_ENV === "production") {
            console.error("Password reset email not sent: BREVO_API_KEY or EMAIL_FROM is missing.")
        } else {
            console.log(`[mail disabled] Password reset link for ${to}: ${link}`)
        }
        return false
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json" },
        body: JSON.stringify({
            sender: { name: "ATSync", email: process.env.EMAIL_FROM },
            to: [ { email: to } ],
            subject: "Reset your ATSync password",
            textContent: `Use this link to choose a new password (valid for 15 minutes):\n\n${link}\n\nIf you did not ask for this, you can ignore this email.`,
            htmlContent: `<p>Use this link to choose a new password (valid for 15 minutes):</p><p><a href="${link}">Reset my password</a></p><p>If you did not ask for this, you can ignore this email.</p>`
        })
    })

    if (!response.ok) throw new Error(`Brevo ${response.status}: ${await response.text()}`)
    return true
}

module.exports = { sendPasswordResetEmail, isConfigured }

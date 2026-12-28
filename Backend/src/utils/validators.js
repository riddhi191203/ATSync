// Same rules live in Frontend/src/lib/validators.js so the form and the API agree.

const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i
const NAME_PATTERN = /^[\p{L}\p{N} ._'-]+$/u

const normalizeEmail = (value) => (typeof value === "string" ? value.trim().toLowerCase() : "")

const isValidEmail = (value) =>
    typeof value === "string" && value.length <= 254 && EMAIL_PATTERN.test(value.trim())

const isValidName = (value) => {
    if (typeof value !== "string") return false
    const name = value.trim()
    return name.length >= 2 && name.length <= 40 && NAME_PATTERN.test(name)
}

// 8-64 characters with a lowercase letter, an uppercase letter, a number and a symbol.
const passwordProblems = (value) => {
    if (typeof value !== "string") return ["Password is required"]

    const problems = []
    if (value.length < 8) problems.push("at least 8 characters")
    if (value.length > 64) problems.push("at most 64 characters")
    if (!/[a-z]/.test(value)) problems.push("a lowercase letter")
    if (!/[A-Z]/.test(value)) problems.push("an uppercase letter")
    if (!/\d/.test(value)) problems.push("a number")
    if (!/[^A-Za-z0-9]/.test(value)) problems.push("a symbol (like ! @ # $)")
    return problems
}

const passwordMessage = (value) => {
    const problems = passwordProblems(value)
    return problems.length ? `Password needs ${problems.join(", ")}.` : ""
}

module.exports = { isValidEmail, isValidName, normalizeEmail, passwordProblems, passwordMessage }

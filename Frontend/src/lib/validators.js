// Same rules as Backend/src/utils/validators.js, so the form and the API agree.

const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i
const NAME_PATTERN = /^[\p{L}\p{N} ._'-]+$/u

export const PASSWORD_RULES = [
  { id: "length", label: "8-64 characters", test: (v) => v.length >= 8 && v.length <= 64 },
  { id: "lower", label: "A lowercase letter", test: (v) => /[a-z]/.test(v) },
  { id: "upper", label: "An uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "number", label: "A number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "A symbol (! @ # $ ...)", test: (v) => /[^A-Za-z0-9]/.test(v) },
]

export const validateName = (value) => {
  const name = value.trim()
  if (!name) return "Please enter your name."
  if (name.length < 2) return "Name must be at least 2 characters."
  if (name.length > 40) return "Name must be 40 characters or fewer."
  if (!NAME_PATTERN.test(name)) return "Use only letters, numbers, spaces and . _ ' -"
  return ""
}

export const validateEmail = (value) => {
  const email = value.trim()
  if (!email) return "Please enter your email address."
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return "Enter a valid email like name@example.com."
  return ""
}

export const validatePassword = (value) => {
  if (!value) return "Please choose a password."
  const missing = PASSWORD_RULES.filter((rule) => !rule.test(value))
  return missing.length ? "Password does not meet all the rules below." : ""
}

export const passwordStrength = (value) => PASSWORD_RULES.filter((rule) => rule.test(value)).length

import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { useAuth } from "../hooks/useAuth"
import { useSeo } from "../../../shared/seo/useSeo"
import { validateName, validateEmail, validatePassword } from "../../../lib/validators"
import AuthLayout from "../components/AuthLayout"
import Field from "../components/Field"
import FormError from "../components/FormError"
import PasswordInput from "../components/PasswordInput"
import PasswordChecklist from "../components/PasswordChecklist"
import { Loading } from "../../../ui/Status"
import { toast } from "../../../ui/toast"
import { field, primary, textLink } from "../../../ui/styles"

const Register = () => {
    useSeo({
        title: "Create Account",
        description: "Create an ATSync account to analyse your resume against a job and prepare for the interview.",
        canonicalPath: "/signup",
        robots: "index,follow",
    })

    const { loading, handleRegister } = useAuth()
    const navigate = useNavigate()
    const [values, setValues] = useState({ username: "", email: "", password: "", confirm: "" })
    const [submitted, setSubmitted] = useState(false)
    const [serverError, setServerError] = useState("")
    const { username, email, password, confirm } = values

    const errors = {
        username: validateName(username),
        email: validateEmail(email),
        password: validatePassword(password),
        confirm: confirm === password ? "" : "Passwords do not match.",
    }
    const shown = (name) => (submitted || values[name] ? errors[name] : "")
    const set = (name) => (event) => setValues((current) => ({ ...current, [name]: event.target.value }))

    const submit = async (event) => {
        event.preventDefault()
        setSubmitted(true)
        setServerError("")
        if (Object.values(errors).some(Boolean)) return

        try {
            await handleRegister({ username: username.trim(), email: email.trim(), password })
            toast("Your account is ready.")
            navigate("/dashboard")
        } catch (err) {
            setServerError(err.response?.data?.message || "Could not create your account. Please try again.")
        }
    }

    if (loading) return <Loading fullScreen title="Creating your account" text="Preparing your workspace..." />

    return (
        <AuthLayout title="Create your account" text="Analyse a resume against a job and keep track of what comes next.">
            <form onSubmit={submit} noValidate className="space-y-4">
                <Field id="fullname" label="Full name" error={shown("username")}>
                    <input id="fullname" autoComplete="name" value={username} onChange={set("username")} required className={field} />
                </Field>
                <Field id="email" label="Email Address" error={shown("email")}>
                    <input id="email" type="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={set("email")} required className={field} />
                </Field>
                <Field id="password" label="Password" error={submitted ? errors.password : ""}>
                    <PasswordInput id="password" autoComplete="new-password" value={password} onChange={set("password")} required />
                    <PasswordChecklist value={password} />
                </Field>
                <Field id="confirm" label="Confirm password" error={shown("confirm")}>
                    <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={set("confirm")} required />
                </Field>
                <FormError message={serverError} />
                <button type="submit" className={`w-full ${primary}`}>Create account</button>
            </form>
            <p className="mt-6 text-center text-sm text-muted">
                Already have an account? <Link to="/login" className={textLink}>Sign in</Link>
            </p>
        </AuthLayout>
    )
}

export default Register

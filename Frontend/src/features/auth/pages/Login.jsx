import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { useAuth } from "../hooks/useAuth"
import { useSeo } from "../../../shared/seo/useSeo"
import { validateEmail } from "../../../lib/validators"
import AuthLayout from "../components/AuthLayout"
import Field from "../components/Field"
import FormError from "../components/FormError"
import PasswordInput from "../components/PasswordInput"
import { Loading } from "../../../ui/Status"
import { field, primary, textLink } from "../../../ui/styles"

const Login = () => {
    useSeo({
        title: "Login",
        description: "Sign in to ATSync to analyse resumes, find skill gaps and prepare for interviews.",
        canonicalPath: "/login",
        robots: "index,follow",
    })

    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")

    const submit = async (event) => {
        event.preventDefault()
        const problem = validateEmail(email) || (password ? "" : "Please enter your password.")
        setError(problem)
        if (problem) return

        try {
            await handleLogin({ email, password })
            navigate("/dashboard")
        } catch (err) {
            setError(err.response?.data?.message || "Could not sign in. Please check your connection and try again.")
        }
    }

    if (loading) return <Loading fullScreen title="Signing you in" text="Restoring your workspace..." />

    return (
        <AuthLayout title="Welcome back" text="Sign in to your reports, applications and practice sessions.">
            <form onSubmit={submit} noValidate className="space-y-4">
                <Field id="email" label="Email Address">
                    <input id="email" type="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className={field} />
                </Field>
                <Field id="password" label="Password" aside={<Link to="/forgot-password" className={textLink}>Forgot password?</Link>}>
                    <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </Field>
                <FormError message={error} />
                <button type="submit" className={`w-full ${primary}`}>Sign In</button>
            </form>
            <p className="mt-6 text-center text-sm text-muted">
                New to ATSync? <Link to="/signup" className={textLink}>Create an account</Link>
            </p>
        </AuthLayout>
    )
}

export default Login

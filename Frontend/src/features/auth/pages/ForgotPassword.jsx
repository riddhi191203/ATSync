import { useState } from "react"
import { Link } from "react-router"
import { forgotPassword } from "../services/auth.api"
import { useSeo } from "../../../shared/seo/useSeo"
import { validateEmail } from "../../../lib/validators"
import AuthLayout from "../components/AuthLayout"
import Field from "../components/Field"
import FormError from "../components/FormError"
import { field, primary, textLink } from "../../../ui/styles"

const ForgotPassword = () => {
    useSeo({ title: "Forgot Password", description: "Request a password reset link.", canonicalPath: "/forgot-password", robots: "noindex,nofollow" })

    const [email, setEmail] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [sent, setSent] = useState("")

    const submit = async (event) => {
        event.preventDefault()
        const problem = validateEmail(email)
        setError(problem)
        if (problem) return

        setLoading(true)
        try {
            const data = await forgotPassword({ email: email.trim() })
            setSent(data.message || "If an account exists for this email, a password reset link has been sent.")
        } catch (err) {
            setError(err.response?.data?.message || "Could not send the reset link. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Reset your password" text="Enter your email and we will send a link.">
            {sent ? (
                <div role="status" className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm">
                    <p className="font-semibold text-success">{sent}</p>
                    <p className="mt-2 text-muted">Check your inbox and spam folder. The link works for 15 minutes.</p>
                </div>
            ) : (
                <form onSubmit={submit} noValidate className="space-y-4">
                    <Field id="email" label="Email Address">
                        <input id="email" type="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className={field} />
                    </Field>
                    <FormError message={error} />
                    <button type="submit" disabled={loading} className={`w-full ${primary}`}>{loading ? "Sending..." : "Send reset link"}</button>
                </form>
            )}
            <p className="mt-6 text-center"><Link to="/login" className={textLink}>Back to sign in</Link></p>
        </AuthLayout>
    )
}

export default ForgotPassword

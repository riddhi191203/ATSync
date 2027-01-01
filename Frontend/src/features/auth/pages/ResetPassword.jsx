import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { resetPassword } from "../services/auth.api"
import { useSeo } from "../../../shared/seo/useSeo"
import { validatePassword } from "../../../lib/validators"
import AuthLayout from "../components/AuthLayout"
import Field from "../components/Field"
import FormError from "../components/FormError"
import PasswordInput from "../components/PasswordInput"
import PasswordChecklist from "../components/PasswordChecklist"
import { primary, textLink } from "../../../ui/styles"

const ResetPassword = () => {
    useSeo({ title: "Reset Password", description: "Choose a new password.", canonicalPath: "/reset-password", robots: "noindex,nofollow" })

    const { userId, token } = useParams()
    const navigate = useNavigate()
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [done, setDone] = useState(false)

    const submit = async (event) => {
        event.preventDefault()
        const problem = validatePassword(password) || (password === confirm ? "" : "Passwords do not match.")
        setError(problem)
        if (problem) return

        setLoading(true)
        try {
            await resetPassword({ userId, token, newPassword: password })
            setDone(true)
            setTimeout(() => navigate("/login"), 3000)
        } catch (err) {
            setError(err.response?.data?.message || "Failed to reset password. The link might be invalid or expired.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Choose a new password">
            {done ? (
                <p role="status" className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm font-semibold text-success">
                    Password reset. Taking you to sign in...
                </p>
            ) : (
                <form onSubmit={submit} noValidate className="space-y-4">
                    <Field id="password" label="New password">
                        <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        <PasswordChecklist value={password} />
                    </Field>
                    <Field id="confirm" label="Confirm new password">
                        <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                    </Field>
                    <FormError message={error} />
                    <button type="submit" disabled={loading} className={`w-full ${primary}`}>{loading ? "Saving..." : "Reset password"}</button>
                </form>
            )}
            <p className="mt-6 text-center"><Link to="/login" className={textLink}>Back to sign in</Link></p>
        </AuthLayout>
    )
}

export default ResetPassword

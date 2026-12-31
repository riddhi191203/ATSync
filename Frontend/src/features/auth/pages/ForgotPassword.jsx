import React, { useState } from "react"
import { Link } from "react-router"
import { forgotPassword } from "../services/auth.api"
import { useSeo } from "../../../shared/seo/useSeo"
import { validateEmail } from "../../../lib/validators"
import FormError from "../components/FormError"
import Logo from "../../../shared/Logo"

const ForgotPassword = () => {
    useSeo({
        title: "Forgot Password",
        description: "Request a password reset link for your ATSync AI account.",
        canonicalPath: "/forgot-password",
        robots: "noindex,nofollow",
    })

    const [email, setEmail] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [successMsg, setSuccessMsg] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSuccessMsg("")

        const emailProblem = validateEmail(email)
        if (emailProblem) {
            setError(emailProblem)
            return
        }

        setLoading(true)

        try {
            const data = await forgotPassword({ email: email.trim() })
            setSuccessMsg(data.message || "If an account exists for this email, a password reset link has been sent.")
        } catch (err) {
            setError(err.response?.data?.message || "Could not send the reset link. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="flex min-h-screen overflow-hidden bg-page text-fg">
            {/* LEFT PANEL */}
            <section data-theme="dark" className="relative hidden w-[58%] overflow-hidden bg-page text-fg lg:flex">
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
                        alt="Workspace"
                        className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-page/80" />
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/10" />
                </div>

                <div className="relative z-20 flex h-full flex-col justify-between p-14">
                    <Link to="/" className="text-3xl font-black tracking-tight text-fg">
                        <Logo />
                    </Link>

                    <div className="max-w-2xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-link">
                            <span className="material-symbols-outlined text-[18px]">
                                lock_reset
                            </span>
                            Account Recovery
                        </div>
                        <h1 className="text-4xl xl:text-5xl font-black leading-[1.1] tracking-tight text-fg">
                            Recover Your Account Access
                        </h1>
                        <p className="mt-5 max-w-lg text-base leading-relaxed text-fg-soft">
                            Provide your registered email address, and we will help you establish a new secure login.
                        </p>
                    </div>
                </div>
            </section>

            {/* RIGHT PANEL */}
            <section className="flex flex-1 items-center justify-center px-6 py-10 lg:px-12">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="mb-8 lg:hidden">
                        <Link to="/" className="text-3xl font-black tracking-tight text-fg">
                            <Logo />
                        </Link>
                    </div>

                    {/* Header */}
                    <div className="mb-7">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-link">
                            Reset Password
                        </div>
                        <h2 className="text-3xl font-black tracking-tight text-fg">
                            Forgot Password?
                        </h2>
                        <p className="mt-3 text-muted">
                            Enter your email below and we'll help you reset your password.
                        </p>
                    </div>

                    {successMsg ? (
                        <div className="space-y-6">
                            <div className="rounded-2xl border border-success/30 bg-success/10 p-5 text-success">
                                <div className="flex items-center gap-3">
                                    <span className="material-symbols-outlined text-[24px]">check_circle</span>
                                    <span className="font-semibold">{successMsg}</span>
                                </div>
                            </div>

                            <p className="text-sm text-muted">
                                Check your inbox, and your spam folder too. The link works for 15 minutes.
                            </p>

                            <div className="text-center">
                                <Link to="/login" className="text-sm font-semibold text-link hover:text-link">
                                    Back to Login
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} noValidate className="space-y-4">
                            <div>
                                <label htmlFor="email" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-line bg-card px-4 py-3 text-[15px] text-fg outline-none transition-all placeholder:text-muted focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                                />
                            </div>

                            <FormError message={error} />

                            <button
                                type="submit"
                                disabled={loading}
                                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
                            >
                                <span>{loading ? "Sending..." : "Send Reset Link"}</span>
                                {!loading && (
                                    <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                                        arrow_forward
                                    </span>
                                )}
                            </button>

                            <div className="text-center pt-4">
                                <Link to="/login" className="font-semibold text-link hover:text-link">
                                    Return to Sign In
                                </Link>
                            </div>
                        </form>
                    )}
                </div>
            </section>
        </main>
    )
}

export default ForgotPassword

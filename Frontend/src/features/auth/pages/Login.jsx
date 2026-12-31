import React, { useState } from "react"
import { Link, useNavigate } from "react-router"
import { useAuth } from "../hooks/useAuth"
import { useSeo } from "../../../shared/seo/useSeo"
import { validateEmail } from "../../../lib/validators"
import FormError from "../components/FormError"
import PasswordInput from "../components/PasswordInput"
import Logo from "../../../shared/Logo"
import { Loading } from "../../../ui/Status"

const Login = () => {
    useSeo({
        title: "Login",
        description:
            "Sign in to ATSync - AI Resume Analyser to improve ATS scores, analyze resumes, detect skill gaps, and prepare for interviews with AI.",
        canonicalPath: "/login",
        keywords: [
            "ATSync",
            "AI resume analyser",
            "ATS resume checker",
            "resume ATS score",
            "AI interview preparation",
            "resume skill gap analysis",
        ],
        robots: "index,follow",
        ogType: "website",
    })

    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        const emailProblem = validateEmail(email)
        if (emailProblem) {
            setError(emailProblem)
            return
        }

        if (!password) {
            setError("Please enter your password.")
            return
        }

        try {
            await handleLogin({ email, password })
            navigate("/")
        } catch (err) {
            setError(err.response?.data?.message || "Could not sign in. Please check your connection and try again.")
        }
    }

    if (loading) {
        return <Loading fullScreen title="Signing you in" text="Restoring your workspace..." />
    }

    return (
        <main className="flex min-h-screen overflow-hidden bg-page text-fg">
            {/* LEFT PANEL */}
            <section data-theme="dark" className="relative hidden w-[58%] overflow-hidden bg-page text-fg lg:flex">
                {/* Background */}
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
                        alt="Workspace"
                        className="h-full w-full object-cover"
                    />

                    <div className="absolute inset-0 bg-page/80" />

                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/10" />
                </div>

                {/* Content */}
                <div className="relative z-20 flex h-full flex-col justify-between p-14">
                    <Link
                        to="/"
                        className="text-3xl font-black tracking-tight text-fg"
                    >
                        <Logo />
                    </Link>

                    <div className="max-w-2xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-link">
                            <span className="material-symbols-outlined text-[18px]">
                                auto_awesome
                            </span>

                            AI-Powered Career Intelligence
                        </div>

                        <h1 className="text-4xl xl:text-5xl font-black leading-[1.1] tracking-tight text-fg">
                            Smarter Resume Analysis For Modern Careers
                        </h1>

                        <p className="mt-5 max-w-lg text-base leading-relaxed text-fg-soft">
                            Improve ATS scores, discover skill gaps, generate
                            interview questions, and optimize your career journey
                            using advanced AI insights.
                        </p>

                        <div className="mt-10 flex flex-wrap gap-4">
                            <div className="rounded-2xl border border-line bg-white/5 px-4 py-3 backdrop-blur-xl">
                                <p className="text-2xl font-black text-fg">
                                    ATS
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Score Check
                                </p>
                            </div>

                            <div className="rounded-2xl border border-line bg-white/5 px-4 py-3 backdrop-blur-xl">
                                <p className="text-2xl font-black text-fg">
                                    AI
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Interview Prep
                                </p>
                            </div>

                            <div className="rounded-2xl border border-line bg-white/5 px-4 py-3 backdrop-blur-xl">
                                <p className="text-2xl font-black text-fg">
                                    Smart
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Skill Analysis
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* RIGHT PANEL */}
            <section className="flex flex-1 items-center justify-center px-6 py-10 lg:px-12">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="mb-8 lg:hidden">
                        <Link
                            to="/"
                            className="text-3xl font-black tracking-tight text-fg"
                        >
                            <Logo />
                        </Link>
                    </div>

                    {/* Header */}
                    <div className="mb-7">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-link">
                            Secure Login
                        </div>

                        <h2 className="text-3xl font-black tracking-tight text-fg">
                            Welcome Back
                        </h2>

                        <p className="mt-3 text-muted">
                            Sign in to continue your AI-powered career journey.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
                            >
                                Email Address
                            </label>

                            <input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-line bg-card px-4 py-3 text-[15px] text-fg outline-none transition-all placeholder:text-muted focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <div className="mb-2 flex items-center justify-between">
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-bold uppercase tracking-[0.2em] text-muted"
                                >
                                    Password
                                </label>

                                <Link
                                    to="/forgot-password"
                                    className="text-xs font-medium text-link transition hover:text-link"
                                >
                                    Forgot Password?
                                </Link>
                            </div>

                            <PasswordInput
                                id="password"
                                autoComplete="current-password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-line bg-card px-4 py-3 text-[15px] text-fg outline-none transition-all placeholder:text-muted focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                            />
                        </div>

                        <FormError message={error} />

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="group flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            <span>Sign In</span>

                            <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                                arrow_forward
                            </span>
                        </button>
                    </form>

                    {/* Signup */}
                    <div className="mt-8 text-center">
                        <p className="text-muted">
                            Don&apos;t have an account?
                            <Link
                                to="/register"
                                className="ml-2 font-semibold text-link hover:text-link"
                            >
                                Create Account
                            </Link>
                        </p>
                    </div>

                    {/* Security */}
                    <div className="mt-8 flex items-center justify-center gap-3 rounded-xl border border-line bg-card px-4 py-3 text-[15px]">
                        <span
                            className="material-symbols-outlined text-link"
                            style={{
                                fontVariationSettings:
                                    '"FILL" 1, "wght" 400, "GRAD" 0, "opsz" 24',
                            }}
                        >
                            verified_user
                        </span>

                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                            Secure HTTPS Connection
                        </span>
                    </div>
                </div>
            </section>
        </main>
    )
}

export default Login
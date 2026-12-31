import React, { useState } from "react"
import { Link, useNavigate } from "react-router"
import { useAuth } from "../hooks/useAuth"
import { useSeo } from "../../../shared/seo/useSeo"
import { validateName, validateEmail, validatePassword } from "../../../lib/validators"
import FieldError from "../components/FieldError"
import FormError from "../components/FormError"
import PasswordInput from "../components/PasswordInput"
import PasswordChecklist from "../components/PasswordChecklist"
import Logo from "../../../shared/Logo"
import { Loading } from "../../../ui/Status"

const Register = () => {
    useSeo({
        title: "Create Account",
        description:
            "Create your ATSync account and unlock AI-powered resume analysis, ATS scoring, skill-gap detection, and interview preparation tools.",
        canonicalPath: "/register",
        keywords: [
            "ATSync register",
            "AI resume analyser",
            "ATS resume checker",
            "resume optimization",
            "AI interview preparation",
            "career growth platform",
        ],
        robots: "index,follow",
        ogType: "website",
    })

    const { loading, handleRegister } = useAuth()
    const navigate = useNavigate()

    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [submitted, setSubmitted] = useState(false)
    const [serverError, setServerError] = useState("")

    const errors = {
        username: validateName(username),
        email: validateEmail(email),
        password: validatePassword(password),
    }
    const showError = (field, value) => (submitted || value ? errors[field] : "")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitted(true)
        setServerError("")

        if (errors.username || errors.email || errors.password) return

        try {
            await handleRegister({
                username: username.trim(),
                email: email.trim(),
                password,
            })

            navigate("/")
        } catch (err) {
            setServerError(err.response?.data?.message || "Could not create your account. Please try again.")
        }
    }

    if (loading) {
        return <Loading fullScreen title="Creating your account" text="Preparing your ATSync AI workspace..." />
    }

    return (
        <main className="flex min-h-screen overflow-hidden bg-page text-fg">
            {/* LEFT PANEL */}
            <section data-theme="dark" className="relative hidden w-[58%] overflow-hidden bg-page text-fg lg:flex">
                {/* Background */}
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3"
                        alt="Modern Workspace"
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
                                psychology
                            </span>

                            AI-Powered Career Intelligence
                        </div>

                        <h1 className="text-4xl xl:text-5xl font-black leading-[1.1] tracking-tight text-fg">
                            Build Smarter Careers With ATSync AI
                        </h1>

                        <p className="mt-5 max-w-lg text-base leading-relaxed text-fg-soft">
                            Analyze resumes, improve ATS scores, discover missing
                            skills, and prepare for interviews with intelligent
                            AI-powered career insights.
                        </p>

                        {/* Stats */}
                        <div className="mt-10 flex flex-wrap gap-4">
                            <div className="rounded-2xl border border-line bg-white/5 px-4 py-3 backdrop-blur-xl">
                                <p className="text-2xl font-black text-fg">
                                    AI
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Resume Analysis
                                </p>
                            </div>

                            <div className="rounded-2xl border border-line bg-white/5 px-4 py-3 backdrop-blur-xl">
                                <p className="text-2xl font-black text-fg">
                                    ATS
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Score Optimization
                                </p>
                            </div>

                            <div className="rounded-2xl border border-line bg-white/5 px-4 py-3 backdrop-blur-xl">
                                <p className="text-2xl font-black text-fg">
                                    Smart
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Interview Preparation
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
                            Create Account
                        </div>

                        <h2 className="text-3xl font-black tracking-tight text-fg">
                            Join ATSync AI
                        </h2>

                        <p className="mt-3 text-muted">
                            Start your AI-powered career journey today.
                        </p>
                    </div>

                    {/* FORM */}
                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        {/* Full Name */}
                        <div>
                            <label
                                htmlFor="fullname"
                                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
                            >
                                Full Name
                            </label>

                            <input
                                id="fullname"
                                type="text"
                                placeholder="John Doe"
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-line bg-card px-4 py-3 text-[15px] text-fg outline-none transition-all placeholder:text-muted focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                            />
                            <FieldError message={showError("username", username)} />
                        </div>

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
                            <FieldError message={showError("email", email)} />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
                            >
                                Password
                            </label>

                            <PasswordInput
                                id="password"
                                autoComplete="new-password"
                                placeholder="Create a strong password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-line bg-card px-4 py-3 text-[15px] text-fg outline-none transition-all placeholder:text-muted focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                            />
                            <PasswordChecklist value={password} />
                            <FieldError message={submitted ? errors.password : ""} />
                        </div>

                        <FormError message={serverError} />

                        {/* BUTTON */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="group flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            <span>Create Account</span>

                            <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                                arrow_forward
                            </span>
                        </button>
                    </form>

                    {/* LOGIN */}
                    <div className="mt-8 text-center">
                        <p className="text-muted">
                            Already have an account?
                            <Link
                                to="/login"
                                className="ml-2 font-semibold text-link hover:text-link"
                            >
                                Sign In
                            </Link>
                        </p>
                    </div>

                    {/* SECURITY */}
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

export default Register
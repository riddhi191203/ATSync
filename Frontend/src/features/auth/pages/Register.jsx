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
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#020617] px-6">
                <div className="flex w-full max-w-sm flex-col items-center gap-5 rounded-3xl border border-slate-800 bg-[#0f172a] px-8 py-10 shadow-2xl">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />

                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-white">
                            Creating Account
                        </h2>

                        <p className="mt-2 text-sm text-slate-400">
                            Preparing your ATSync AI workspace...
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <main className="flex min-h-screen overflow-hidden bg-[#020617] text-white">
            {/* LEFT PANEL */}
            <section className="relative hidden w-[58%] overflow-hidden lg:flex">
                {/* Background */}
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3"
                        alt="Modern Workspace"
                        className="h-full w-full object-cover"
                    />

                    <div className="absolute inset-0 bg-[#020617]/80" />

                    <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-transparent to-violet-500/10" />
                </div>

                {/* Content */}
                <div className="relative z-20 flex h-full flex-col justify-between p-14">
                    <Link
                        to="/"
                        className="text-3xl font-black tracking-tight text-white"
                    >
                        <Logo />
                    </Link>

                    <div className="max-w-2xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-4 py-2 text-sm text-sky-300">
                            <span className="material-symbols-outlined text-[18px]">
                                psychology
                            </span>

                            AI-Powered Career Intelligence
                        </div>

                        <h1 className="text-4xl xl:text-5xl font-black leading-[1.1] tracking-tight text-white">
                            Build Smarter Careers With ATSync AI
                        </h1>

                        <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300">
                            Analyze resumes, improve ATS scores, discover missing
                            skills, and prepare for interviews with intelligent
                            AI-powered career insights.
                        </p>

                        {/* Stats */}
                        <div className="mt-10 flex flex-wrap gap-4">
                            <div className="rounded-2xl border border-slate-800 bg-white/5 px-4 py-3 backdrop-blur-xl">
                                <p className="text-2xl font-black text-white">
                                    AI
                                </p>

                                <p className="mt-1 text-sm text-slate-400">
                                    Resume Analysis
                                </p>
                            </div>

                            <div className="rounded-2xl border border-slate-800 bg-white/5 px-4 py-3 backdrop-blur-xl">
                                <p className="text-2xl font-black text-white">
                                    ATS
                                </p>

                                <p className="mt-1 text-sm text-slate-400">
                                    Score Optimization
                                </p>
                            </div>

                            <div className="rounded-2xl border border-slate-800 bg-white/5 px-4 py-3 backdrop-blur-xl">
                                <p className="text-2xl font-black text-white">
                                    Smart
                                </p>

                                <p className="mt-1 text-sm text-slate-400">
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
                            className="text-3xl font-black tracking-tight text-white"
                        >
                            <Logo />
                        </Link>
                    </div>

                    {/* Header */}
                    <div className="mb-7">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-sky-300">
                            Create Account
                        </div>

                        <h2 className="text-3xl font-black tracking-tight text-white">
                            Join ATSync AI
                        </h2>

                        <p className="mt-3 text-slate-400">
                            Start your AI-powered career journey today.
                        </p>
                    </div>

                    {/* FORM */}
                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        {/* Full Name */}
                        <div>
                            <label
                                htmlFor="fullname"
                                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400"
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
                                className="w-full rounded-xl border border-slate-800 bg-[#0f172a] px-4 py-3 text-[15px] text-white outline-none transition-all placeholder:text-slate-500 focus:border-sky-500/40 focus:ring-4 focus:ring-sky-500/10"
                            />
                            <FieldError message={showError("username", username)} />
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400"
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
                                className="w-full rounded-xl border border-slate-800 bg-[#0f172a] px-4 py-3 text-[15px] text-white outline-none transition-all placeholder:text-slate-500 focus:border-sky-500/40 focus:ring-4 focus:ring-sky-500/10"
                            />
                            <FieldError message={showError("email", email)} />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400"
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
                                className="w-full rounded-xl border border-slate-800 bg-[#0f172a] px-4 py-3 text-[15px] text-white outline-none transition-all placeholder:text-slate-500 focus:border-sky-500/40 focus:ring-4 focus:ring-sky-500/10"
                            />
                            <PasswordChecklist value={password} />
                            <FieldError message={submitted ? errors.password : ""} />
                        </div>

                        <FormError message={serverError} />

                        {/* BUTTON */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="group flex w-full items-center justify-center gap-3 rounded-xl bg-sky-500 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition-all hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            <span>Create Account</span>

                            <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                                arrow_forward
                            </span>
                        </button>
                    </form>

                    {/* LOGIN */}
                    <div className="mt-8 text-center">
                        <p className="text-slate-400">
                            Already have an account?
                            <Link
                                to="/login"
                                className="ml-2 font-semibold text-sky-400 hover:text-sky-300"
                            >
                                Sign In
                            </Link>
                        </p>
                    </div>

                    {/* SECURITY */}
                    <div className="mt-8 flex items-center justify-center gap-3 rounded-xl border border-slate-800 bg-[#0f172a] px-4 py-3 text-[15px]">
                        <span
                            className="material-symbols-outlined text-sky-400"
                            style={{
                                fontVariationSettings:
                                    '"FILL" 1, "wght" 400, "GRAD" 0, "opsz" 24',
                            }}
                        >
                            verified_user
                        </span>

                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                            Secure HTTPS Connection
                        </span>
                    </div>
                </div>
            </section>
        </main>
    )
}

export default Register
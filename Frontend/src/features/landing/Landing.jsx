import { Link } from "react-router"
import { useSeo } from "../../shared/seo/useSeo"
import Logo from "../../shared/Logo"
import ThemeToggle from "../../ui/ThemeToggle"

const features = [
    { icon: "speed", title: "ATS match score", text: "See how well your resume matches a job description before you apply." },
    { icon: "troubleshoot", title: "Skill gaps", text: "Find the skills the role asks for that your resume does not show yet." },
    { icon: "forum", title: "Interview questions", text: "Technical and behavioural questions for that role, with model answers." },
    { icon: "route", title: "Preparation roadmap", text: "A day-by-day plan so you know what to study and in what order." },
    { icon: "picture_as_pdf", title: "Tailored resume", text: "Export a resume written for the job as a PDF." },
    { icon: "send", title: "Telegram bot", text: "Send your resume and the job description in chat and get the analysis back." },
]

const steps = [
    { title: "Upload your resume", text: "A PDF up to 5 MB, or a short summary about yourself." },
    { title: "Paste the job description", text: "The role you actually want to apply for." },
    { title: "Read your report", text: "Score, skill gaps, questions and a plan, saved to your account." },
]

const sample = [
    { label: "Required by the job", value: 80 },
    { label: "Preferred by the job", value: 75 },
    { label: "Resume basics", value: 100 },
]

const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary-hover"

const Landing = () => {
    useSeo({
        description: "ATSync scores your resume against a job description, finds skill gaps and prepares you for the interview.",
        canonicalPath: "/",
        keywords: ["ATSync", "AI resume analyser", "ATS score", "interview preparation"],
    })

    return (
        <div className="min-h-screen overflow-x-hidden bg-page text-left text-fg">
            <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 whitespace-nowrap px-4 py-5 sm:px-6">
                <Link to="/" className="font-display text-lg font-extrabold tracking-tight sm:text-2xl">
                    <Logo />
                </Link>
                <nav className="flex items-center gap-3 text-sm sm:gap-5">
                    <a href="#features" className="hidden text-fg-soft transition hover:text-fg sm:block">Features</a>
                    <a href="#how" className="hidden text-fg-soft transition hover:text-fg sm:block">How it works</a>
                    <ThemeToggle />
                    <Link to="/login" className="text-fg-soft transition hover:text-fg">Sign in</Link>
                    <Link to="/register" className="rounded-lg bg-primary px-3 py-2 font-semibold text-white sm:px-4 transition hover:bg-primary-hover">Get started</Link>
                </nav>
            </header>

            <main>
                <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
                    <div aria-hidden className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />
                    <div aria-hidden className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />

                    <div className="relative animate-fade-up">
                        <p className="inline-block rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-link">
                            AI resume analysis
                        </p>
                        <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-[3.25rem] sm:text-balance">
                            Know your score <span className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">before the recruiter does</span>
                        </h1>
                        <p className="mt-6 max-w-lg text-lg leading-relaxed text-fg-soft">
                            ATSync compares your resume with a job description, shows what is missing and gets you ready for the interview.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/register" className={primary}>
                                Analyse my resume <span className="material-symbols-outlined">arrow_forward</span>
                            </Link>
                            <Link to="/login" className="rounded-xl border border-line-strong px-6 py-3 text-sm font-semibold transition hover:border-primary">
                                I have an account
                            </Link>
                        </div>
                    </div>

                    <div className="relative animate-fade-up-delay rounded-3xl border border-line bg-card/90 p-6 shadow-2xl shadow-primary/10 sm:p-8">
                        <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-muted">
                            <span>Sample report</span>
                            <span>Full Stack Developer</span>
                        </div>
                        <div className="mt-6 flex items-center gap-6">
                            <div className="grid h-32 w-32 shrink-0 place-items-center rounded-full bg-[conic-gradient(var(--primary)_0_82%,var(--line)_82%_100%)]">
                                <div className="grid h-24 w-24 place-items-center rounded-full bg-card">
                                    <span className="font-display text-3xl font-extrabold">82%</span>
                                </div>
                            </div>
                            <p className="text-sm leading-relaxed text-fg-soft">A strong match. Add evidence of testing and cloud deployment to close the gap.</p>
                        </div>
                        <ul className="mt-7 space-y-4">
                            {sample.map((row) => (
                                <li key={row.label}>
                                    <div className="mb-1.5 flex justify-between text-sm text-fg-soft">
                                        <span>{row.label}</span>
                                        <span>{row.value}%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-subtle">
                                        <div className="h-2 rounded-full bg-gradient-to-r from-primary to-primary" style={{ width: `${row.value}%` }} />
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-6 flex flex-wrap gap-2 text-xs">
                            {["Docker", "Unit testing", "CI/CD"].map((gap) => (
                                <span key={gap} className="rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-warning">Missing: {gap}</span>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="features" className="mx-auto max-w-6xl px-6 py-16">
                    <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Everything in one report</h2>
                    <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((item) => (
                            <li key={item.title} className="rounded-2xl border border-line bg-card p-6 transition hover:-translate-y-1 hover:border-primary/50">
                                <span className="material-symbols-outlined rounded-xl bg-primary/10 p-2.5 text-link">{item.icon}</span>
                                <h3 className="mt-4 font-display text-lg font-bold">{item.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
                            </li>
                        ))}
                    </ul>
                </section>

                <section id="how" className="mx-auto max-w-6xl px-6 py-16">
                    <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Three steps</h2>
                    <ol className="mt-10 grid gap-5 md:grid-cols-3">
                        {steps.map((step, index) => (
                            <li key={step.title} className="rounded-2xl border border-line p-6">
                                <span className="font-display text-4xl font-extrabold text-link">0{index + 1}</span>
                                <h3 className="mt-3 font-display text-lg font-bold">{step.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="mx-auto max-w-6xl px-6 py-16">
                    <div className="rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/15 to-primary/15 px-6 py-14 text-center">
                        <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Check your next application</h2>
                        <p className="mx-auto mt-3 max-w-md text-fg-soft">Create an account, upload your resume and get your report.</p>
                        <Link to="/register" className={`${primary} mt-7`}>Get started</Link>
                    </div>
                </section>
            </main>

            <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-8 text-sm text-muted">
                <span>ATSync AI</span>
                <a href="https://github.com/riddhi191203/ATSync" target="_blank" rel="noreferrer" className="transition hover:text-fg">Source on GitHub</a>
            </footer>
        </div>
    )
}

export default Landing

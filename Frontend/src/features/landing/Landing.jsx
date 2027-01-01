import { useState } from "react"
import { Link } from "react-router"
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react"
import { useSeo } from "../../shared/seo/useSeo"
import Logo from "../../shared/Logo"
import { EditorialRule, ProofReveal } from "../../ui/MotionPrimitives"
import ThemeToggle from "../../ui/ThemeToggle"
import { eyebrow, primary, secondary } from "../../ui/styles"
import { faqs, more, privacy, steps, uses } from "./content"
import ReportPreview from "./ReportPreview"
import Showcase from "./Showcase"

const NAV = [
    ["#features", "Workspace"],
    ["#how", "How it works"],
    ["#privacy", "Data"],
    ["#faq", "FAQ"],
]
const wrap = "mx-auto w-full max-w-[76rem] px-5 sm:px-8"

const Header = () => {
    const [open, setOpen] = useState(false)
    const links = NAV.map(([href, label]) => (
        <a
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className="inline-flex min-h-6 items-center text-sm text-fg-soft transition-colors hover:text-fg"
        >
            {label}
        </a>
    ))

    return (
        <header
            className="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur-md"
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        >
            <div className={`flex h-16 items-center justify-between gap-4 ${wrap}`}>
                <Link to="/" className="whitespace-nowrap text-lg tracking-tight sm:text-[1.2rem]">
                    <Logo />
                </Link>

                <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
                    {links}
                </nav>

                <div className="flex items-center gap-2.5 whitespace-nowrap">
                    <ThemeToggle />
                    <Link
                        to="/login"
                        className="hidden px-2.5 py-1.5 text-sm font-medium text-fg-soft transition-colors hover:text-fg sm:block"
                    >
                        Login
                    </Link>
                    <Link
                        to="/signup"
                        className={`hidden min-[420px]:inline-flex ${primary} !py-1.5`}
                    >
                        Get started
                    </Link>
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        aria-expanded={open}
                        aria-label="Menu"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-line-strong bg-card text-fg-soft md:hidden"
                    >
                        {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
                    </button>
                </div>
            </div>

            {open && (
                <nav
                    aria-label="Mobile"
                    className={`flex flex-col gap-1 border-t border-line bg-card pb-5 pt-3 md:hidden ${wrap}`}
                >
                    {NAV.map(([href, label]) => (
                        <a
                            key={href}
                            href={href}
                            onClick={() => setOpen(false)}
                            className="border-b border-line/60 py-2.5 text-sm text-fg-soft hover:text-fg"
                        >
                            {label}
                        </a>
                    ))}
                    <Link to="/login" onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium text-fg">
                        Login
                    </Link>
                    <Link to="/signup" onClick={() => setOpen(false)} className={`mt-2 w-full ${primary}`}>
                        Get started
                    </Link>
                </nav>
            )}
        </header>
    )
}

const Landing = () => {
    useSeo({
        description: "Compare your resume with a job description, find skill gaps, prepare for interviews and track your applications.",
        canonicalPath: "/",
        keywords: ["ATSync", "AI resume analyser", "resume match score", "interview preparation"],
    })

    return (
        <div className="min-h-screen overflow-x-clip bg-page text-fg">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
            >
                Skip to content
            </a>
            <Header />

            <main id="main">
                {/* HERO — Asymmetric Broadsheet + Interactive Proof Sheet */}
                <section className="editorial-grid border-b border-line">
                    <div className={`grid items-center gap-12 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:py-22 ${wrap}`}>
                        <div className="max-w-xl">
                            <p className={eyebrow}>00 · Evidence-first career desk</p>
                            <h1 className="mt-4 font-display text-[3.1rem] leading-[0.98] tracking-[-0.015em] text-balance text-fg sm:text-[4.15rem] xl:text-[4.7rem]">
                                See what the job asks for, and what your resume{" "}
                                <em className="italic text-link">proves.</em>
                            </h1>
                            <p className="mt-6 max-w-md text-base leading-[1.65] text-fg-soft sm:text-[1.0625rem]">
                                Compare your resume against a job description, trace quoted evidence line by line, practise the interview and track every application in one quiet workspace.
                            </p>
                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                <Link to="/signup" className={`${primary} !px-5 !py-2.5`}>
                                    Get started
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                                <a href="#features" className={`${secondary} !px-5 !py-2.5`}>
                                    Explore workspace
                                </a>
                            </div>

                            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-5 text-xs">
                                <div>
                                    <dt className="font-mono uppercase tracking-[0.08em] text-muted">Input</dt>
                                    <dd className="mt-1 font-medium text-fg">PDF or summary</dd>
                                </div>
                                <div>
                                    <dt className="font-mono uppercase tracking-[0.08em] text-muted">Proof</dt>
                                    <dd className="mt-1 font-medium text-fg">Quoted lines</dd>
                                </div>
                                <div>
                                    <dt className="font-mono uppercase tracking-[0.08em] text-muted">Prep</dt>
                                    <dd className="mt-1 font-medium text-fg">Rubric practice</dd>
                                </div>
                            </dl>
                        </div>

                        <div className="relative">
                            <ReportPreview />
                        </div>
                    </div>
                </section>

                {/* WORKSPACE SHOWCASE — Interactive Modules + Full Capability Ledger */}
                <section id="features" className={`scroll-mt-20 py-20 lg:py-24 ${wrap}`}>
                    <ProofReveal>
                        <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-end">
                            <div>
                                <p className={eyebrow}>01 · The Workspace</p>
                                <h2 className="mt-2 font-display text-4xl leading-[1.04] text-balance sm:text-5xl">
                                    One desk from first draft to final offer
                                </h2>
                            </div>
                            <p className="max-w-md text-sm leading-relaxed text-fg-soft md:justify-self-end">
                                Switch between the core surfaces below. Every figure and requirement shown here is clearly labelled demonstration data; inside your account, every view reflects only your own records.
                            </p>
                        </div>
                    </ProofReveal>

                    <Showcase />

                    <div className="mt-16 pt-2">
                        <p className={`mb-5 ${eyebrow}`}>Also built in</p>
                        <dl className="grid border-y border-line sm:grid-cols-2 lg:grid-cols-3">
                            {more.map((item, idx) => (
                                <div
                                    key={item.title}
                                    className="border-b border-line py-6 transition-colors hover:bg-card/60 sm:px-6 sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:border-r lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-last-child(-n+3)]:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0"
                                >
                                    <dt className="flex items-baseline gap-2.5 font-semibold text-fg">
                                        <span className="font-mono text-[10px] font-medium text-link">
                                            0{idx + 4}
                                        </span>
                                        {item.title}
                                    </dt>
                                    <dd className="mt-2 pl-6 text-sm leading-relaxed text-muted">
                                        {item.text}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                {/* WORKFLOW — Oversized Editorial Numerals */}
                <section id="how" className="scroll-mt-20 border-y border-line bg-card/60 py-20 lg:py-24">
                    <div className={wrap}>
                        <ProofReveal>
                            <p className={eyebrow}>02 · Method</p>
                            <h2 className="mt-2 font-display text-4xl leading-[1.04] sm:text-5xl">
                                How it works
                            </h2>
                        </ProofReveal>
                        <EditorialRule className="mt-8" />
                        <ol className="grid gap-10 pt-10 md:grid-cols-3 md:gap-12">
                            {steps.map((step, index) => (
                                <ProofReveal key={step.title} delay={index * 0.08}>
                                    <li className="flex h-full flex-col">
                                        <span className="font-display text-6xl leading-none text-link">
                                            0{index + 1}
                                        </span>
                                        <h3 className="mt-5 text-lg font-semibold leading-snug text-fg">
                                            {step.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-fg-soft">
                                            {step.text}
                                        </p>
                                    </li>
                                </ProofReveal>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* USE CASES — Asymmetric Split Ledger */}
                <section aria-labelledby="uses-heading" className={`grid gap-10 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:py-24 ${wrap}`}>
                    <ProofReveal>
                        <p className={eyebrow}>03 · Who it serves</p>
                        <h2 id="uses-heading" className="mt-2 font-display text-4xl leading-[1.05] text-balance sm:text-5xl">
                            Useful when you are
                        </h2>
                    </ProofReveal>
                    <ul className="divide-y divide-line border-y border-line">
                        {uses.map((use, idx) => (
                            <li key={use.title} className="grid gap-2 py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:items-baseline">
                                <span className="font-mono text-xs text-muted">0{idx + 1}</span>
                                <div>
                                    <h3 className="text-base font-semibold text-fg">{use.title}</h3>
                                    <p className="mt-1 text-sm leading-relaxed text-fg-soft">{use.text}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* PRIVACY & AI TRANSPARENCY — High-Contrast Obsidian Reading Room Band */}
                <section
                    id="privacy"
                    data-theme="dark"
                    aria-labelledby="privacy-heading"
                    className="scroll-mt-20 border-y border-line bg-page py-20 text-fg lg:py-24"
                >
                    <div className={wrap}>
                        <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
                            <div>
                                <p className={eyebrow}>04 · Data &amp; AI Transparency</p>
                                <h2 id="privacy-heading" className="mt-2 font-display text-4xl leading-[1.04] sm:text-5xl">
                                    What happens to your data
                                </h2>
                            </div>
                            <p className="max-w-md text-sm leading-relaxed text-fg-soft md:justify-self-end">
                                Plain terms with no hidden promises. We tell you what is stored, what goes to Google’s Gemini, and how to delete everything cleanly.
                            </p>
                        </div>
                        <ul className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                            {privacy.map((item, idx) => (
                                <li key={item.title} className="border-t border-line-strong pt-4">
                                    <span className="font-mono text-[10px] text-link">0{idx + 1}</span>
                                    <h3 className="mt-2 text-sm font-semibold text-fg">{item.title}</h3>
                                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* FAQ — Clean Editorial Accordion */}
                <section id="faq" className="mx-auto w-full max-w-3xl scroll-mt-20 px-5 py-20 sm:px-8 lg:py-24">
                    <p className={eyebrow}>05 · Questions</p>
                    <h2 className="mt-2 font-display text-4xl leading-[1.06] sm:text-5xl">
                        Frequently asked
                    </h2>
                    <div className="mt-8 divide-y divide-line border-y border-line">
                        {faqs.map(([question, answer]) => (
                            <details key={question} className="group py-1">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium text-fg hover:text-link">
                                    <span>{question}</span>
                                    <ChevronDown
                                        className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
                                        aria-hidden="true"
                                    />
                                </summary>
                                <p className="pb-5 pr-8 text-sm leading-relaxed text-fg-soft">
                                    {answer}
                                </p>
                            </details>
                        ))}
                    </div>
                </section>

                {/* FINAL CTA */}
                <section className={`pb-20 pt-4 ${wrap}`}>
                    <div className="flex flex-col justify-between gap-6 border-y border-line-strong bg-card px-6 py-12 sm:px-10 md:flex-row md:items-center sheet-shadow">
                        <div>
                            <p className={eyebrow}>Ready when you are</p>
                            <h2 className="mt-2 font-display text-4xl leading-[1.04] sm:text-5xl">
                                Start with your next application
                            </h2>
                            <p className="mt-2 text-sm text-fg-soft">
                                Create an account, add your resume and paste the job you want to test against.
                            </p>
                        </div>
                        <Link to="/signup" className={`shrink-0 self-start md:self-center ${primary} !px-6 !py-3`}>
                            Get started
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </div>
                </section>
            </main>

            <footer className="border-t border-line bg-card/50">
                <div className={`flex flex-col gap-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between ${wrap}`}>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                        <span className="text-base text-fg"><Logo /></span>
                        <span className="font-mono text-xs">© {new Date().getFullYear()} ATSync AI</span>
                    </div>
                    <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                        {NAV.map(([href, label]) => (
                            <a key={href} href={href} className="inline-flex min-h-6 items-center hover:text-fg">{label}</a>
                        ))}
                        <Link to="/login" className="inline-flex min-h-6 items-center hover:text-fg">Login</Link>
                        <a
                            href="https://github.com/riddhi191203/ATSync"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-6 items-center font-mono hover:text-fg"
                        >
                            GitHub ↗
                        </a>
                    </nav>
                </div>
            </footer>
        </div>
    )
}

export default Landing

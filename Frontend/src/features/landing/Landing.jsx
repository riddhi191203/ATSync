import { useState } from "react"
import { Link } from "react-router"
import { useSeo } from "../../shared/seo/useSeo"
import Logo from "../../shared/Logo"
import ThemeToggle from "../../ui/ThemeToggle"
import { primary, secondary } from "../../ui/styles"
import { features, faqs, privacy, steps, uses } from "./content"
import ReportPreview from "./ReportPreview"

const NAV = [ [ "#features", "Features" ], [ "#how", "How it works" ], [ "#faq", "FAQ" ] ]
const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-6"
const heading = "text-2xl font-semibold tracking-tight text-balance sm:text-3xl"

const Header = () => {
    const [open, setOpen] = useState(false)
    const links = NAV.map(([ href, label ]) => (
        <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg py-2 text-sm text-fg-soft hover:text-fg">{label}</a>
    ))

    return (
        <header className="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur-xl" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
            <div className={`flex h-16 items-center justify-between gap-2 ${wrap}`}>
                <Link to="/" className="whitespace-nowrap text-lg font-bold tracking-tight sm:text-xl"><Logo /></Link>
                <nav aria-label="Sections" className="hidden gap-7 md:flex">{links}</nav>
                <div className="flex items-center gap-2 whitespace-nowrap sm:gap-3">
                    <ThemeToggle />
                    <Link to="/login" className="hidden py-2 text-sm font-semibold text-fg-soft hover:text-fg sm:block">Login</Link>
                    <Link to="/signup" className="hidden rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover min-[420px]:block">Get started</Link>
                    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-line-strong md:hidden">
                        <span aria-hidden className="material-symbols-outlined">{open ? "close" : "menu"}</span>
                    </button>
                </div>
            </div>
            {open && (
                <nav aria-label="Mobile" className={`flex flex-col border-t border-line pb-4 pt-2 md:hidden ${wrap}`}>
                    {links}
                    <Link to="/login" className="py-2 text-sm font-semibold">Login</Link>
                    <Link to="/signup" className={`mt-2 text-center ${primary}`}>Get started</Link>
                </nav>
            )}
        </header>
    )
}

const Landing = () => {
    useSeo({
        description: "Compare your resume with a job description, find skill gaps, prepare for interviews and track your applications.",
        canonicalPath: "/",
        keywords: [ "ATSync", "AI resume analyser", "resume match score", "interview preparation" ],
    })

    return (
        <div className="min-h-screen overflow-x-clip bg-page text-fg">
            <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
            <Header />

            <main id="main">
                <section className={`relative grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24 ${wrap}`}>
                    <div aria-hidden className="pointer-events-none absolute left-1/4 top-0 h-80 w-80 rounded-full bg-primary/15 blur-[110px]" />
                    <div className="relative animate-fade-up">
                        <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-5xl">Your next career move, powered by AI.</h1>
                        <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">
                            Analyse your resume, uncover skill gaps, discover opportunities and prepare for interviews, all in one career workspace.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/signup" className={primary}>Get started</Link>
                            <a href="#features" className={secondary}>Explore features</a>
                        </div>
                    </div>
                    <div className="relative animate-fade-up-delay"><ReportPreview /></div>
                </section>

                <section id="features" className={`scroll-mt-20 py-16 ${wrap}`}>
                    <h2 className={heading}>One workspace from first draft to offer</h2>
                    <p className="mt-2 text-sm text-muted">The examples in these cards are made up.</p>
                    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((item) => (
                            <li key={item.title} className={`reveal flex flex-col rounded-xl border border-line bg-card p-5 transition-colors hover:border-primary ${item.wide ? "lg:col-span-2" : ""}`}>
                                <h3 className="font-semibold">{item.title}</h3>
                                <p className="mt-1 text-sm text-muted">{item.text}</p>
                                <div aria-hidden className="mt-auto pt-4">{item.demo}</div>
                            </li>
                        ))}
                    </ul>
                </section>

                <section id="how" className={`scroll-mt-20 py-16 ${wrap}`}>
                    <h2 className={heading}>How it works</h2>
                    <ol className="mt-8 grid gap-4 md:grid-cols-3">
                        {steps.map((step, index) => (
                            <li key={step.title} className="reveal border-t-2 border-primary pt-4">
                                <p className="text-sm font-semibold text-link">Step {index + 1}</p>
                                <h3 className="mt-1 font-semibold">{step.title}</h3>
                                <p className="mt-1 text-sm text-muted">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section aria-labelledby="uses-heading" className={`py-16 ${wrap}`}>
                    <h2 id="uses-heading" className={heading}>Useful when you are</h2>
                    <ul className="mt-8 grid gap-4 md:grid-cols-3">
                        {uses.map((use) => (
                            <li key={use.title} className="reveal rounded-xl border border-line p-5">
                                <h3 className="font-semibold">{use.title}</h3>
                                <p className="mt-1 text-sm text-muted">{use.text}</p>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="privacy-heading" className={`py-16 ${wrap}`}>
                    <div className="rounded-xl border border-line bg-card p-6 sm:p-8">
                        <h2 id="privacy-heading" className={heading}>What happens to your data</h2>
                        <ul className="mt-6 grid gap-5 sm:grid-cols-2">
                            {privacy.map((item) => (
                                <li key={item.title}>
                                    <h3 className="text-sm font-semibold">{item.title}</h3>
                                    <p className="mt-1 text-sm text-muted">{item.text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section id="faq" className="mx-auto w-full max-w-3xl scroll-mt-20 px-4 py-16 sm:px-6">
                    <h2 className={heading}>Frequently asked questions</h2>
                    <div className="mt-6 divide-y divide-line border-y border-line">
                        {faqs.map(([ question, answer ]) => (
                            <details key={question} className="group py-1">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-semibold">
                                    {question}
                                    <span aria-hidden className="material-symbols-outlined text-muted transition group-open:rotate-180">expand_more</span>
                                </summary>
                                <p className="pb-4 text-sm leading-relaxed text-muted">{answer}</p>
                            </details>
                        ))}
                    </div>
                </section>

                <section className={`py-16 ${wrap}`}>
                    <div className="rounded-xl border border-primary/30 bg-primary/10 px-6 py-12 text-center">
                        <h2 className={heading}>Start with your next application</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm text-fg-soft">Create an account, add your resume and paste the job you want.</p>
                        <Link to="/signup" className={`mt-6 inline-block ${primary}`}>Get started</Link>
                    </div>
                </section>
            </main>

            <footer className="border-t border-line">
                <div className={`flex flex-col gap-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between ${wrap}`}>
                    <div>
                        <p className="font-bold text-fg"><Logo /></p>
                        <p className="mt-1">© {new Date().getFullYear()} ATSync AI</p>
                    </div>
                    <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
                        {NAV.map(([ href, label ]) => <a key={href} href={href} className="py-1 hover:text-fg">{label}</a>)}
                        <Link to="/login" className="py-1 hover:text-fg">Login</Link>
                        <a href="https://github.com/riddhi191203/ATSync" target="_blank" rel="noopener noreferrer" className="py-1 hover:text-fg">Source on GitHub</a>
                    </nav>
                </div>
            </footer>
        </div>
    )
}

export default Landing

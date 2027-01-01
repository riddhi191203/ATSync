import { useCallback, useEffect, useState } from "react"
import { ArrowUpRight, CheckCircle2, RefreshCw, Search, Star } from "lucide-react"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState } from "../../../ui/Status"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import { toast } from "../../../ui/toast"
import { missingFrom } from "../missing"
import * as api from "../services/portfolio.api"
import { control, eyebrow, field, panel, primary, secondary, textButton, textLink } from "../../../ui/styles"

const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."

const Project = ({ project, onSave }) => {
    const [summary, setSummary] = useState(null)
    const missing = missingFrom(project)

    const save = async (event) => {
        event.preventDefault()
        if (await onSave(project.repoId, { summary })) setSummary(null)
    }

    return (
        <li
            className={`${panel} flex flex-col gap-3 transition-shadow hover:sheet-shadow ${
                project.featured ? "border-t-2 border-t-primary" : ""
            }`}
        >
            <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 break-words font-semibold text-fg">
                    <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-link hover:underline"
                    >
                        {project.name}
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                    </a>
                </h3>
                <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-medium text-fg-soft">
                    <input
                        type="checkbox"
                        aria-label={`Featured: ${project.name}`}
                        checked={project.featured}
                        onChange={(e) => onSave(project.repoId, { featured: e.target.checked })}
                        className="h-3.5 w-3.5 accent-primary"
                    />
                    Featured
                </label>
            </div>

            {project.description && (
                <p className="break-words text-sm leading-relaxed text-muted">{project.description}</p>
            )}
            {project.summary && summary === null && (
                <p className="break-words rounded-r-md border-l-2 border-primary bg-accent-soft/25 py-2 pl-3 pr-2 text-sm text-fg-soft">
                    {project.summary}
                </p>
            )}

            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-muted">
                {project.language && (
                    <span className="rounded border border-line bg-page px-1.5 py-0.5 text-fg-soft">
                        {project.language}
                    </span>
                )}
                <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3" aria-hidden="true" />
                    {project.stars} {project.stars === 1 ? "star" : "stars"}
                </span>
                {project.pushedAt && (
                    <span>Updated {new Date(project.pushedAt).toLocaleDateString()}</span>
                )}
                {project.isFork && <span>Fork</span>}
                {project.archived && <span>Archived</span>}
                {project.homepage && (
                    <a
                        href={project.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link hover:underline"
                    >
                        Live link
                    </a>
                )}
            </p>
            {project.topics.length > 0 && (
                <p className="break-words font-mono text-[10px] text-muted">
                    {project.topics.join(" · ")}
                </p>
            )}
            {project.featured && missing.length > 0 && (
                <p className="rounded border border-warning/30 bg-warning-soft px-2.5 py-1 text-xs text-warning">
                    To complete it, add {missing.join(", ")}.
                </p>
            )}

            <div className="mt-auto pt-1">
                {summary === null ? (
                    <button
                        type="button"
                        onClick={() => setSummary(project.summary)}
                        className={`!text-xs ${textLink}`}
                    >
                        {project.summary ? "Edit what you did" : "Say what you did"}
                    </button>
                ) : (
                    <form onSubmit={save}>
                        <textarea
                            aria-label={`What you did on ${project.name}`}
                            autoFocus
                            rows={3}
                            maxLength={500}
                            value={summary}
                            onChange={(e) => setSummary(e.target.value)}
                            className={field}
                        />
                        <div className="mt-2 flex items-center gap-4">
                            <button type="submit" className={primary}>Save</button>
                            <button type="button" onClick={() => setSummary(null)} className={textButton}>
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </li>
    )
}

const Portfolio = () => {
    useSeo({
        title: "Portfolio",
        description: "Your projects from GitHub.",
        canonicalPath: "/portfolio",
        robots: "noindex,nofollow",
    })

    const [portfolio, setPortfolio] = useState(undefined)
    const [username, setUsername] = useState("")
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)
    const [showForks, setShowForks] = useState(false)
    const [query, setQuery] = useState("")
    const [language, setLanguage] = useState("")

    const load = useCallback(
        () =>
            api.getPortfolio()
                .then((result) => {
                    setPortfolio(result.portfolio)
                    setError("")
                })
                .catch((err) => setError(message(err))),
        []
    )

    useEffect(() => {
        load()
    }, [load])

    const run = async (action, done) => {
        setError("")
        setBusy(true)
        try {
            const result = await action()
            setPortfolio(result.portfolio ?? null)
            if (done) toast(done)
            return true
        } catch (err) {
            setError(message(err))
            return false
        } finally {
            setBusy(false)
        }
    }

    const connect = (event) => {
        event.preventDefault()
        if (!username.trim()) return setError("Enter your GitHub username.")
        run(() => api.connectGithub(username.trim()))
    }

    if (portfolio === undefined) {
        return error
            ? <ErrorState title="Could not load your portfolio" text={error} onRetry={load} />
            : <PageSkeleton label="Loading your portfolio" />
    }

    const projects = portfolio?.projects ?? []
    const featured = projects.filter((p) => p.featured)
    const languages = [...new Set(projects.map((p) => p.language).filter(Boolean))].sort()
    const wanted = query.trim().toLowerCase()
    const others = projects.filter(
        (p) =>
            !p.featured &&
            (showForks || !p.isFork) &&
            (!language || p.language === language) &&
            (!wanted || `${p.name} ${p.description ?? ""}`.toLowerCase().includes(wanted))
    )
    const save = (repoId, fields) => run(() => api.updateProject(repoId, fields))
    const grid = (items) => (
        <ul className="mt-4 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((project) => (
                <Project key={project.repoId} project={project} onSave={save} />
            ))}
        </ul>
    )

    return (
        <>
            <PageHeader
                eyebrow="Selected Work"
                title="Portfolio"
                description="Curate public GitHub repositories and annotate your specific contributions on each project."
            />

            <Alert message={error} className="mb-6" />

            {!portfolio ? (
                <form onSubmit={connect} noValidate className={`max-w-xl ${panel}`}>
                    <p className={eyebrow}>Connect source</p>
                    <label className="mt-3 block text-sm font-medium text-fg">
                        GitHub username
                        <input
                            value={username}
                            maxLength={39}
                            placeholder="octocat"
                            onChange={(e) => setUsername(e.target.value)}
                            className={`mt-1.5 font-normal ${field}`}
                        />
                    </label>
                    <p className="mt-3 text-xs leading-relaxed text-muted">
                        Only public repositories are read. No password or OAuth access is requested, so this does not verify account ownership.
                    </p>
                    <button type="submit" disabled={busy} className={`mt-5 ${primary}`}>
                        {busy ? "Fetching..." : "Show my repositories"}
                    </button>
                </form>
            ) : (
                <>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-lg border border-line bg-card px-5 py-3.5 text-sm">
                        <span className="inline-flex items-center gap-1.5 font-medium text-link">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Connected
                        </span>
                        <span className="break-all font-mono text-xs text-fg">
                            github.com/{portfolio.githubUsername}
                        </span>
                        <span className="font-mono text-[11px] text-muted">
                            Synced {new Date(portfolio.syncedAt).toLocaleDateString()}
                        </span>
                        <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
                            <button
                                type="button"
                                disabled={busy}
                                onClick={() => run(api.syncPortfolio, "Repositories synced.")}
                                className={secondary}
                            >
                                <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} aria-hidden="true" />
                                {busy ? "Working..." : "Sync again"}
                            </button>
                            <ConfirmButton
                                label="Disconnect"
                                question="Remove these projects and your notes?"
                                onConfirm={() => run(() => api.disconnect().then(() => ({})))}
                            />
                        </div>
                    </div>

                    <section aria-label="Featured projects" className="mt-8">
                        <p className={eyebrow}>Showcase</p>
                        <h2 className="mt-0.5 font-display text-3xl text-fg">
                            Featured <span className="font-mono text-sm text-muted">({featured.length} of 6)</span>
                        </h2>
                        {featured.length === 0 ? (
                            <p className="mt-3 text-sm text-muted">
                                Tick “Featured” on the projects you want to lead with.
                            </p>
                        ) : (
                            grid(featured)
                        )}
                    </section>

                    <section aria-label="Other projects" className="mt-10 border-t border-line pt-8">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className={eyebrow}>Index</p>
                                <h2 className="mt-0.5 font-display text-3xl text-fg">
                                    Other repositories <span className="font-mono text-sm text-muted">({others.length})</span>
                                </h2>
                            </div>
                            {projects.some((p) => p.isFork) && (
                                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-fg-soft">
                                    <input
                                        type="checkbox"
                                        checked={showForks}
                                        onChange={(e) => setShowForks(e.target.checked)}
                                        className="h-3.5 w-3.5 accent-primary"
                                    />
                                    Show forks
                                </label>
                            )}
                        </div>

                        {projects.length > 0 && (
                            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                <div className="relative flex-1 sm:max-w-sm">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                                    <input
                                        type="search"
                                        aria-label="Search repositories"
                                        placeholder="Search repositories…"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        className={`w-full pl-9 ${control}`}
                                    />
                                </div>
                                {languages.length > 1 && (
                                    <select
                                        aria-label="Language"
                                        value={language}
                                        onChange={(e) => setLanguage(e.target.value)}
                                        className={control}
                                    >
                                        <option value="">All languages</option>
                                        {languages.map((name) => (
                                            <option key={name}>{name}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        )}

                        {projects.length > 0 && others.length === 0 && (
                            <p className="mt-4 text-sm text-muted">No other repository matches.</p>
                        )}
                        {projects.length === 0 ? (
                            <p className="mt-4 text-sm text-muted">This account has no public repositories.</p>
                        ) : (
                            grid(others)
                        )}
                    </section>
                </>
            )}
        </>
    )
}

export default Portfolio

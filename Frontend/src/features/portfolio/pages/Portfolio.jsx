import { useCallback, useEffect, useState } from "react"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState } from "../../../ui/Status"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import { toast } from "../../../ui/toast"
import { missingFrom } from "../missing"
import * as api from "../services/portfolio.api"
import { control, field, panel, primary, textButton, textLink as secondary } from "../../../ui/styles"

const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."

const Project = ({ project, onSave }) => {
    const [summary, setSummary] = useState(null) // null: not editing
    const missing = missingFrom(project)

    const save = async (event) => {
        event.preventDefault()
        if (await onSave(project.repoId, { summary })) setSummary(null)
    }

    return (
        <li className={`${panel} flex flex-col gap-3 ${project.featured ? "border-t-4 border-t-primary" : ""}`}>
            <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 break-words font-semibold">
                    <a href={project.url} target="_blank" rel="noopener noreferrer" className="hover:text-link">{project.name}</a>
                </h3>
                <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-fg-soft">
                    <input type="checkbox" aria-label={`Featured: ${project.name}`} checked={project.featured} onChange={(e) => onSave(project.repoId, { featured: e.target.checked })} className="h-4 w-4 accent-primary" />
                    Featured
                </label>
            </div>

            {project.description && <p className="break-words text-sm text-muted">{project.description}</p>}
            {project.summary && summary === null && <p className="break-words border-l-2 border-primary pl-3 text-sm text-fg-soft">{project.summary}</p>}

            <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                {project.language && <span>{project.language}</span>}
                <span>{project.stars} {project.stars === 1 ? "star" : "stars"}</span>
                {project.pushedAt && <span>Updated {new Date(project.pushedAt).toLocaleDateString()}</span>}
                {project.isFork && <span>Fork</span>}
                {project.archived && <span>Archived</span>}
                {project.homepage && <a href={project.homepage} target="_blank" rel="noopener noreferrer" className="text-link">Live link</a>}
            </p>
            {project.topics.length > 0 && <p className="break-words text-xs text-muted">{project.topics.join(" · ")}</p>}
            {project.featured && missing.length > 0 && <p className="text-xs text-warning">To complete it, add {missing.join(", ")}.</p>}

            {summary === null ? (
                <button type="button" onClick={() => setSummary(project.summary)} className={`self-start ${secondary}`}>
                    {project.summary ? "Edit what you did" : "Say what you did"}
                </button>
            ) : (
                <form onSubmit={save}>
                    <textarea aria-label={`What you did on ${project.name}`} autoFocus rows={3} maxLength={500} value={summary} onChange={(e) => setSummary(e.target.value)} className={field} />
                    <div className="mt-2 flex items-center gap-4">
                        <button type="submit" className={primary}>Save</button>
                        <button type="button" onClick={() => setSummary(null)} className={textButton}>Cancel</button>
                    </div>
                </form>
            )}
        </li>
    )
}

const Portfolio = () => {
    useSeo({ title: "Portfolio", description: "Your projects from GitHub.", canonicalPath: "/portfolio", robots: "noindex,nofollow" })

    const [portfolio, setPortfolio] = useState(undefined) // undefined: not loaded, null: not connected
    const [username, setUsername] = useState("")
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)
    const [showForks, setShowForks] = useState(false)
    const [query, setQuery] = useState("")
    const [language, setLanguage] = useState("")

    const load = useCallback(
        () => api.getPortfolio()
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
    const languages = [ ...new Set(projects.map((p) => p.language).filter(Boolean)) ].sort()
    const wanted = query.trim().toLowerCase()
    const others = projects.filter((p) => !p.featured && (showForks || !p.isFork)
        && (!language || p.language === language)
        && (!wanted || `${p.name} ${p.description ?? ""}`.toLowerCase().includes(wanted)))
    const save = (repoId, fields) => run(() => api.updateProject(repoId, fields))
    const grid = (items) => (
        <ul className="mt-4 grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((project) => <Project key={project.repoId} project={project} onSave={save} />)}
        </ul>
    )

    return (
        <>
            <PageHeader title="Portfolio" description="Pick the projects you want to show and say what you did on each." />

            <Alert message={error} className="mb-6" />

            {!portfolio ? (
                <form onSubmit={connect} noValidate className={`max-w-xl ${panel}`}>
                    <label className="block text-sm text-fg-soft">
                        GitHub username
                        <input value={username} maxLength={39} onChange={(e) => setUsername(e.target.value)} className={`mt-1.5 ${field}`} />
                    </label>
                    <p className="mt-3 text-xs text-muted">Only public repositories are read. No password or access is asked for, so this does not prove the account is yours.</p>
                    <button type="submit" disabled={busy} className={`mt-4 ${primary}`}>{busy ? "Fetching..." : "Show my repositories"}</button>
                </form>
            ) : (
                <>
                    <div className={`flex flex-wrap items-center gap-x-6 gap-y-3 text-sm ${panel}`}>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-success"><span aria-hidden className="material-symbols-outlined">check_circle</span>Connected</span>
                        <span className="break-all text-fg-soft">github.com/{portfolio.githubUsername}</span>
                        <span className="text-muted">Synced {new Date(portfolio.syncedAt).toLocaleDateString()}</span>
                        <button type="button" disabled={busy} onClick={() => run(api.syncPortfolio, "Repositories synced.")} className={secondary}>{busy ? "Working..." : "Sync again"}</button>
                        <ConfirmButton label="Disconnect" question="Remove these projects and your notes?" onConfirm={() => run(() => api.disconnect().then(() => ({})))} />
                    </div>

                    <section aria-label="Featured projects" className="mt-8">
                        <h2 className="text-lg font-semibold">Featured <span className="text-muted">{featured.length} of 6</span></h2>
                        {featured.length === 0 ? <p className="mt-3 text-sm text-muted">Tick “Featured” on the projects you want to lead with.</p> : grid(featured)}
                    </section>

                    <section aria-label="Other projects" className="mt-10">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-lg font-semibold">Other repositories <span className="text-muted">{others.length}</span></h2>
                            {projects.some((p) => p.isFork) && (
                                <label className="flex items-center gap-2 text-sm text-muted">
                                    <input type="checkbox" checked={showForks} onChange={(e) => setShowForks(e.target.checked)} className="h-4 w-4 accent-primary" />
                                    Show forks
                                </label>
                            )}
                        </div>
                        {projects.length > 0 && (
                            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                                <input type="search" aria-label="Search repositories" placeholder="Search repositories" value={query} onChange={(e) => setQuery(e.target.value)} className={`sm:max-w-sm ${field}`} />
                                {languages.length > 1 && (
                                    <select aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value)} className={control}>
                                        <option value="">All languages</option>
                                        {languages.map((name) => <option key={name}>{name}</option>)}
                                    </select>
                                )}
                            </div>
                        )}
                        {projects.length > 0 && others.length === 0 && <p className="mt-3 text-sm text-muted">No other repository matches.</p>}
                        {projects.length === 0 ? <p className="mt-3 text-sm text-muted">This account has no public repositories.</p> : grid(others)}
                    </section>
                </>
            )}
        </>
    )
}

export default Portfolio

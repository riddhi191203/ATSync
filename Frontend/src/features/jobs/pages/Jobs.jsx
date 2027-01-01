import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { ArrowUpRight, Bookmark, Check, Compass, FileSearch, MapPin, Search } from "lucide-react"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState } from "../../../ui/Status"
import Drawer from "../../../ui/Drawer"
import EmptyState from "../../../ui/EmptyState"
import PageHeader from "../../../ui/PageHeader"
import Skeleton from "../../../ui/Skeleton"
import { useWide } from "../../../ui/useWide"
import { createApplication, listApplications } from "../../applications/services/applications.api"
import { salaryOf, toApplication } from "../listing"
import { searchJobs } from "../services/jobs.api"
import { toast } from "../../../ui/toast"
import { eyebrow, field, primary, secondary, textLink } from "../../../ui/styles"

const COUNTRIES = [
    ["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"], ["CA", "Canada"],
    ["AU", "Australia"], ["DE", "Germany"], ["SG", "Singapore"], ["AE", "United Arab Emirates"],
]
const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."
const posted = (job) => job.postedAt && `Posted ${new Date(job.postedAt).toLocaleDateString()}. `
const placesOf = (job) =>
    (job.locations.length > 4
        ? `${job.locations.slice(0, 4).join(", ")} and ${job.locations.length - 4} more`
        : job.locations.join(", ")) || "Anywhere"

const Actions = ({ job, saved, saving, onSave, apply }) => (
    <>
        <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Apply on Himalayas: ${job.title}`}
            className={apply}
        >
            Apply on Himalayas
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        {saved ? (
            <Link
                to="/applications"
                className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-primary/30 bg-accent-soft px-3 py-1.5 text-xs font-medium text-link hover:underline"
            >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                In your tracker
            </Link>
        ) : (
            <button
                type="button"
                disabled={saving}
                onClick={() => onSave(job)}
                aria-label={`Save to tracker: ${job.title}`}
                className={secondary}
            >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                Save to tracker
            </button>
        )}
    </>
)

const Row = ({ job, selected, onSelect, ...actions }) => {
    const salary = salaryOf(job)

    return (
        <li
            className={`relative min-w-0 px-4 py-4 transition-colors sm:px-5 ${
                selected ? "bg-accent-soft/45" : "hover:bg-subtle/40"
            }`}
        >
            {selected && (
                <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-primary" />
            )}
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h2 className="font-sans text-[15px] leading-snug tracking-normal">
                        <button
                            type="button"
                            onClick={() => onSelect(job)}
                            aria-current={selected ? "true" : undefined}
                            className="min-h-6 cursor-pointer break-words text-left font-semibold text-fg hover:text-link hover:underline"
                        >
                            {job.title}
                        </button>
                    </h2>
                    <p className="mt-0.5 break-words text-sm text-fg-soft">{job.company}</p>
                </div>
                {job.employmentType && (
                    <span className="shrink-0 rounded-[3px] border border-line bg-page px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                        {job.employmentType}
                    </span>
                )}
            </div>

            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1 break-words">
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {placesOf(job)}
                </span>
                {salary && <span className="font-mono font-medium text-link">{salary}</span>}
            </p>
            <p className="mt-1.5 font-mono text-[10px] text-muted">{posted(job)}Source: Himalayas</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
                <Actions job={job} apply={textLink} {...actions} />
            </div>
        </li>
    )
}

const Details = ({ job, ...actions }) => {
    const facts = [
        ["Location", placesOf(job)],
        ["Type", job.employmentType],
        ["Level", job.seniority.join(", ")],
        ["Salary", salaryOf(job)],
    ].filter(([, value]) => value)

    return (
        <>
            <p className={eyebrow}>{job.company}</p>
            <p className="mt-1.5 break-words font-display text-3xl leading-[1.06] text-fg">
                {job.title}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Actions job={job} apply={primary} {...actions} />
            </div>
            <dl className="mt-6 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-2.5 border-y border-line py-4 text-sm">
                {facts.map(([label, value]) => (
                    <div key={label} className="contents">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted self-center">
                            {label}
                        </dt>
                        <dd className="break-words font-medium text-fg">{value}</dd>
                    </div>
                ))}
            </dl>
            {job.excerpt && (
                <div className="mt-5">
                    <p className={`mb-1.5 ${eyebrow}`}>Summary</p>
                    <p className="break-words text-sm leading-relaxed text-fg-soft">{job.excerpt}</p>
                </div>
            )}
            <p className="mt-4 text-xs text-muted">
                This is the listing’s summary. The full description is on Himalayas.
            </p>
            <Link
                to="/analyze"
                className="mt-5 flex items-center justify-between rounded-md border border-line bg-page px-4 py-3 text-sm font-medium text-link transition-colors hover:border-primary hover:bg-accent-soft/40"
            >
                <span className="inline-flex items-center gap-2">
                    <FileSearch className="h-4 w-4" aria-hidden="true" />
                    Check your resume against this job
                </span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
        </>
    )
}

const Jobs = () => {
    useSeo({
        title: "Jobs",
        description: "Remote job listings.",
        canonicalPath: "/jobs",
        robots: "noindex,nofollow",
    })

    const wide = useWide()
    const [form, setForm] = useState({ q: "", country: "IN", worldwide: false })
    const [result, setResult] = useState(null)
    const [savedUrls, setSavedUrls] = useState(() => new Set())
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(true)
    const [savingId, setSavingId] = useState("")
    const [selectedId, setSelectedId] = useState("")

    const fetchPage = useCallback(
        (params, page, earlier = []) =>
            searchJobs({ ...params, page })
                .then((answer) => {
                    const seen = new Set(earlier.map((job) => job.id))
                    setResult({
                        ...answer,
                        params,
                        jobs: [...earlier, ...answer.jobs.filter((job) => !seen.has(job.id))],
                    })
                    setError("")
                })
                .catch((err) => setError(message(err)))
                .finally(() => setBusy(false)),
        []
    )

    useEffect(() => {
        fetchPage({ q: "", country: "IN", worldwide: false }, 1)
        listApplications()
            .then(({ applications }) =>
                setSavedUrls((urls) => new Set([...urls, ...applications.map((a) => a.jobUrl).filter(Boolean)]))
            )
            .catch(() => setError("Could not check which jobs are already in your tracker."))
    }, [fetchPage])

    const load = (params, page = 1, earlier = []) => {
        setBusy(true)
        setError("")
        fetchPage(params, page, earlier)
    }

    const submit = (event) => {
        event.preventDefault()
        load({ ...form, q: form.q.trim() })
    }

    const save = async (job) => {
        setSavingId(job.id)
        setError("")
        try {
            await createApplication(toApplication(job))
            setSavedUrls((urls) => new Set(urls).add(job.url))
            toast("Saved to your tracker.")
        } catch (err) {
            setError(message(err))
        } finally {
            setSavingId("")
        }
    }

    const chosen = result?.jobs.find((job) => job.id === selectedId)
    const shown = wide ? chosen ?? result?.jobs[0] : chosen
    const actions = (job) => ({ saved: savedUrls.has(job.url), saving: savingId === job.id, onSave: save })

    return (
        <>
            <PageHeader
                eyebrow="Discovery Desk"
                title="Jobs"
                description={
                    <>
                        Remote listings sourced from{" "}
                        <a href="https://himalayas.app" target="_blank" rel="noopener noreferrer" className={textLink}>
                            Himalayas
                        </a>
                        . ATSync does not verify third-party postings.
                    </>
                }
            />

            <form
                role="search"
                onSubmit={submit}
                className="flex flex-col gap-3 rounded-lg border border-line bg-card p-4 md:flex-row md:items-end"
            >
                <label className="block flex-1 text-xs font-medium text-fg-soft">
                    Role or skill
                    <div className="relative mt-1.5">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                        <input
                            type="search"
                            value={form.q}
                            maxLength={100}
                            placeholder="React, TypeScript, Product…"
                            onChange={(e) => setForm({ ...form, q: e.target.value })}
                            className={`pl-9 ${field}`}
                        />
                    </div>
                </label>
                <label className="block text-xs font-medium text-fg-soft md:w-48">
                    Country you work from
                    <select
                        value={form.country}
                        onChange={(e) => setForm({ ...form, country: e.target.value })}
                        className={`mt-1.5 ${field}`}
                    >
                        {COUNTRIES.map(([code, name]) => (
                            <option key={code} value={code}>{name}</option>
                        ))}
                    </select>
                </label>
                <label className="flex cursor-pointer items-center gap-2 py-2 text-sm text-fg-soft">
                    <input
                        type="checkbox"
                        checked={form.worldwide}
                        onChange={(e) => setForm({ ...form, worldwide: e.target.checked })}
                        className="h-4 w-4 accent-primary"
                    />
                    Include worldwide jobs
                </label>
                <div className="flex gap-2">
                    <button type="submit" disabled={busy} className={primary}>Search</button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                            const blank = { q: "", country: "IN", worldwide: false }
                            setForm(blank)
                            load(blank)
                        }}
                        className={secondary}
                    >
                        Reset
                    </button>
                </div>
            </form>

            <Alert message={error} className="mt-5" />

            {!result ? (
                busy ? (
                    <div role="status" aria-label="Finding jobs" className="mt-6 space-y-3">
                        <Skeleton className="h-28" />
                        <Skeleton className="h-28" />
                        <Skeleton className="h-28" />
                    </div>
                ) : (
                    <ErrorState title="Could not load jobs" onRetry={() => load({ ...form, q: form.q.trim() })} />
                )
            ) : (
                <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <section aria-label="Listings" aria-busy={busy} className="min-w-0">
                        <p role="status" className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                            {busy
                                ? "Searching..."
                                : `${result.total.toLocaleString("en-US")} ${result.total === 1 ? "listing" : "listings"} · newest first`}
                        </p>
                        {result.jobs.length === 0 ? (
                            <EmptyState
                                icon={Compass}
                                title="Nothing matched."
                                text="Try a broader keyword or enable worldwide jobs."
                            />
                        ) : (
                            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-card">
                                {result.jobs.map((job) => (
                                    <Row
                                        key={job.id}
                                        job={job}
                                        selected={wide && job === shown}
                                        onSelect={(j) => setSelectedId(j.id)}
                                        {...actions(job)}
                                    />
                                ))}
                            </ul>
                        )}
                        {result.hasMore && result.page < 50 && (
                            <button
                                type="button"
                                disabled={busy}
                                onClick={() => load(result.params, result.page + 1, result.jobs)}
                                className={`mt-4 w-full ${secondary}`}
                            >
                                Show more
                            </button>
                        )}
                    </section>

                    {wide && shown && (
                        <section
                            aria-label="Selected job"
                            className="studio-scroll sticky top-20 max-h-[calc(100vh-6rem)] min-w-0 overflow-y-auto rounded-lg border border-line bg-card p-6 sheet-shadow"
                        >
                            <Details job={shown} {...actions(shown)} />
                        </section>
                    )}
                </div>
            )}

            {!wide && shown && (
                <Drawer title="Job details" onClose={() => setSelectedId("")}>
                    <Details job={shown} {...actions(shown)} />
                </Drawer>
            )}
        </>
    )
}

export default Jobs

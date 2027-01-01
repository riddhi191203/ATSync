import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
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
import { field, primary, secondary, textLink } from "../../../ui/styles"

const COUNTRIES = [
    [ "IN", "India" ], [ "US", "United States" ], [ "GB", "United Kingdom" ], [ "CA", "Canada" ],
    [ "AU", "Australia" ], [ "DE", "Germany" ], [ "SG", "Singapore" ], [ "AE", "United Arab Emirates" ]
]
const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."
const posted = (job) => job.postedAt && `Posted ${new Date(job.postedAt).toLocaleDateString()}. `
const placesOf = (job) => (job.locations.length > 4 ? `${job.locations.slice(0, 4).join(", ")} and ${job.locations.length - 4} more` : job.locations.join(", ")) || "Anywhere"

const Actions = ({ job, saved, saving, onSave, apply }) => (
    <>
        {/* Their terms: the apply link is used exactly as given. */}
        <a href={job.url} target="_blank" rel="noopener noreferrer" aria-label={`Apply on Himalayas: ${job.title}`} className={apply}>Apply on Himalayas</a>
        {saved ? (
            <Link to="/applications" className="inline-flex min-h-6 items-center text-sm font-semibold text-success hover:underline">In your tracker</Link>
        ) : (
            <button type="button" disabled={saving} onClick={() => onSave(job)} aria-label={`Save to tracker: ${job.title}`} className={secondary}>
                Save to tracker
            </button>
        )}
    </>
)

// A row holds what is needed to compare listings; the rest is in the pane.
const Row = ({ job, selected, onSelect, ...actions }) => {
    const salary = salaryOf(job)

    return (
        <li className={`min-w-0 px-4 py-4 sm:px-5 ${selected ? "bg-primary/5 shadow-[inset_3px_0_0_var(--primary)]" : ""}`}>
            <h2 className="font-sans text-base tracking-normal">
                <button type="button" onClick={() => onSelect(job)} aria-current={selected ? "true" : undefined} className="cursor-pointer break-words text-left font-semibold hover:underline">
                    {job.title}
                </button>
            </h2>
            <p className="break-words text-sm text-fg-soft">{job.company}</p>
            <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                <span className="break-words">{placesOf(job)}</span>
                {job.employmentType && <span>{job.employmentType}</span>}
                {salary && <span className="font-semibold text-success">{salary}</span>}
            </p>
            <p className="mt-1 text-xs text-muted">{posted(job)}Source: Himalayas</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
                <Actions job={job} apply={textLink} {...actions} />
            </div>
        </li>
    )
}

const Details = ({ job, ...actions }) => {
    const facts = [
        [ "Location", placesOf(job) ],
        [ "Type", job.employmentType ],
        [ "Level", job.seniority.join(", ") ],
        [ "Salary", salaryOf(job) ]
    ].filter(([ , value ]) => value)

    return (
        <>
            <p className="break-words font-display text-2xl font-semibold leading-tight">{job.title}</p>
            <p className="mt-1 break-words text-fg-soft">{job.company}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
                <Actions job={job} apply={primary} {...actions} />
            </div>
            <dl className="mt-5 grid grid-cols-[5rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-y border-line py-4 text-sm">
                {facts.map(([ label, value ]) => (
                    <div key={label} className="contents">
                        <dt className="text-muted">{label}</dt>
                        <dd className="break-words">{value}</dd>
                    </div>
                ))}
            </dl>
            {job.excerpt && <p className="mt-4 break-words text-sm leading-relaxed text-fg-soft">{job.excerpt}</p>}
            <p className="mt-3 text-xs text-muted">This is the listing’s summary. The full description is on Himalayas.</p>
            <Link to="/analyze" className={`mt-4 ${textLink}`}>Check your resume against this job</Link>
        </>
    )
}

const Jobs = () => {
    useSeo({ title: "Jobs", description: "Remote job listings.", canonicalPath: "/jobs", robots: "noindex,nofollow" })

    const wide = useWide()
    const [form, setForm] = useState({ q: "", country: "IN", worldwide: false })
    const [result, setResult] = useState(null) // { params, jobs, total, page, hasMore }
    const [savedUrls, setSavedUrls] = useState(() => new Set())
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(true)
    const [savingId, setSavingId] = useState("")
    const [selectedId, setSelectedId] = useState("")

    // Only ever updates state after the answer, so it is safe to call from an effect.
    const fetchPage = useCallback(
        (params, page, earlier = []) => searchJobs({ ...params, page })
            .then((answer) => {
                // New listings shift the pages along, so one can come round twice.
                const seen = new Set(earlier.map((job) => job.id))
                setResult({ ...answer, params, jobs: [ ...earlier, ...answer.jobs.filter((job) => !seen.has(job.id)) ] })
                setError("")
            })
            .catch((err) => setError(message(err)))
            .finally(() => setBusy(false)),
        []
    )

    useEffect(() => {
        fetchPage({ q: "", country: "IN", worldwide: false }, 1)
        listApplications()
            .then(({ applications }) => setSavedUrls((urls) => new Set([ ...urls, ...applications.map((a) => a.jobUrl).filter(Boolean) ])))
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
    // A wide screen always has one open beside the list; a phone only when asked.
    const shown = wide ? chosen ?? result?.jobs[0] : chosen
    const actions = (job) => ({ saved: savedUrls.has(job.url), saving: savingId === job.id, onSave: save })

    return (
        <>
            <PageHeader
                title="Jobs"
                description={<>
                    Remote jobs only, listed by{" "}
                    <a href="https://himalayas.app" target="_blank" rel="noopener noreferrer" className={textLink}>Himalayas</a>.
                    ATSync does not check the listings.
                </>}
            />

            <form role="search" onSubmit={submit} className="flex flex-col gap-3 border-b border-line pb-5 md:flex-row md:items-end">
                <label className="block flex-1 text-sm text-fg-soft">
                    Role or skill
                    <input type="search" value={form.q} maxLength={100} onChange={(e) => setForm({ ...form, q: e.target.value })} className={`mt-1.5 ${field}`} />
                </label>
                <label className="block text-sm text-fg-soft">
                    Country you work from
                    <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={`mt-1.5 ${field}`}>
                        {COUNTRIES.map(([ code, name ]) => <option key={code} value={code}>{name}</option>)}
                    </select>
                </label>
                <label className="flex items-center gap-2 py-2.5 text-sm text-fg-soft">
                    <input type="checkbox" checked={form.worldwide} onChange={(e) => setForm({ ...form, worldwide: e.target.checked })} className="h-4 w-4 accent-primary" />
                    Include worldwide jobs
                </label>
                <button type="submit" disabled={busy} className={primary}>Search</button>
                <button type="button" disabled={busy} onClick={() => { const blank = { q: "", country: "IN", worldwide: false }; setForm(blank); load(blank) }} className={secondary}>Reset</button>
            </form>

            <Alert message={error} className="mt-6" />

            {!result ? (
                busy ? <div role="status" aria-label="Finding jobs" className="mt-6 space-y-3"><Skeleton className="h-32" /><Skeleton className="h-32" /><Skeleton className="h-32" /></div> : <ErrorState title="Could not load jobs" onRetry={() => load({ ...form, q: form.q.trim() })} />
            ) : (
                <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <section aria-label="Listings" aria-busy={busy} className="min-w-0">
                        <p role="status" className="text-sm text-muted">
                            {busy ? "Searching..." : `${result.total.toLocaleString("en-US")} ${result.total === 1 ? "listing" : "listings"}, newest first`}
                        </p>
                        {result.jobs.length === 0 ? (
                            <div className="mt-3"><EmptyState title="Nothing matched." text="Try a broader word or include worldwide jobs." /></div>
                        ) : (
                            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
                                {result.jobs.map((job) => <Row key={job.id} job={job} selected={wide && job === shown} onSelect={(j) => setSelectedId(j.id)} {...actions(job)} />)}
                            </ul>
                        )}
                        {result.hasMore && result.page < 50 && (
                            <button type="button" disabled={busy} onClick={() => load(result.params, result.page + 1, result.jobs)} className={`mt-4 ${secondary}`}>
                                Show more
                            </button>
                        )}
                    </section>
                    {wide && shown && (
                        <section aria-label="Selected job" className="sticky top-20 max-h-[calc(100vh-6rem)] min-w-0 overflow-y-auto rounded-xl border border-line bg-card p-6">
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

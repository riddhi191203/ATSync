import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState } from "../../../ui/Status"
import EmptyState from "../../../ui/EmptyState"
import PageHeader from "../../../ui/PageHeader"
import Skeleton from "../../../ui/Skeleton"
import { createApplication, listApplications } from "../../applications/services/applications.api"
import { salaryOf, toApplication } from "../listing"
import { searchJobs } from "../services/jobs.api"
import { toast } from "../../../ui/toast"
import { field, panel, primary, secondary, textLink } from "../../../ui/styles"

const COUNTRIES = [
    [ "IN", "India" ], [ "US", "United States" ], [ "GB", "United Kingdom" ], [ "CA", "Canada" ],
    [ "AU", "Australia" ], [ "DE", "Germany" ], [ "SG", "Singapore" ], [ "AE", "United Arab Emirates" ]
]
const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."

const Job = ({ job, saved, saving, onSave }) => {
    const salary = salaryOf(job)
    const places = job.locations.length > 4 ? `${job.locations.slice(0, 4).join(", ")} and ${job.locations.length - 4} more` : job.locations.join(", ")

    return (
        <li className={`${panel} flex min-w-0 flex-col gap-3`}>
            <div className="flex items-start gap-3">
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-semibold uppercase text-link">{job.company?.[0] || "?"}</span>
                <div className="min-w-0">
                    <h2 className="break-words font-semibold">{job.title}</h2>
                    <p className="break-words text-sm text-fg-soft">{job.company}</p>
                </div>
            </div>
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                <span className="break-words">{places || "Anywhere"}</span>
                {job.employmentType && <span>{job.employmentType}</span>}
                {job.seniority.length > 0 && <span>{job.seniority.join(", ")}</span>}
                {salary && <span className="text-success">{salary}</span>}
            </p>
            {job.excerpt && <p className="line-clamp-3 break-words text-sm text-muted">{job.excerpt}</p>}
            <p className="text-xs text-muted">
                {job.postedAt && <>Posted {new Date(job.postedAt).toLocaleDateString()} · </>}
                Source: Himalayas
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-4 text-sm">
                {/* Their terms: the apply link is used exactly as given. */}
                <a href={job.url} target="_blank" rel="noopener noreferrer" aria-label={`Apply on Himalayas: ${job.title}`} className={primary}>Apply on Himalayas</a>
                {saved ? (
                    <Link to="/applications" className="inline-flex min-h-6 items-center font-semibold text-success hover:underline">In your tracker</Link>
                ) : (
                    <button type="button" disabled={saving} onClick={() => onSave(job)} aria-label={`Save to tracker: ${job.title}`} className={secondary}>
                        Save to tracker
                    </button>
                )}
            </div>
        </li>
    )
}

const Jobs = () => {
    useSeo({ title: "Jobs", description: "Remote job listings.", canonicalPath: "/jobs", robots: "noindex,nofollow" })

    const [form, setForm] = useState({ q: "", country: "IN", worldwide: false })
    const [result, setResult] = useState(null) // { params, jobs, total, page, hasMore }
    const [savedUrls, setSavedUrls] = useState(() => new Set())
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(true)
    const [savingId, setSavingId] = useState("")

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

            <form role="search" onSubmit={submit} className={`flex flex-col gap-4 md:flex-row md:items-end ${panel}`}>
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
                busy ? <div role="status" aria-label="Finding jobs" className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-56" /><Skeleton className="h-56" /><Skeleton className="h-56" /></div> : <ErrorState title="Could not load jobs" onRetry={() => load({ ...form, q: form.q.trim() })} />
            ) : (
                <section aria-label="Listings" aria-busy={busy} className="mt-8">
                    <p role="status" className="text-sm text-muted">
                        {busy ? "Searching..." : `${result.total.toLocaleString("en-US")} ${result.total === 1 ? "listing" : "listings"}, newest first`}
                    </p>
                    {result.jobs.length === 0 ? (
                        <div className="mt-4"><EmptyState title="Nothing matched." text="Try a broader word or include worldwide jobs." /></div>
                    ) : (
                        <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {result.jobs.map((job) => <Job key={job.id} job={job} saved={savedUrls.has(job.url)} saving={savingId === job.id} onSave={save} />)}
                        </ul>
                    )}
                    {result.hasMore && result.page < 50 && (
                        <button type="button" disabled={busy} onClick={() => load(result.params, result.page + 1, result.jobs)} className={`mt-6 ${primary}`}>
                            Show more
                        </button>
                    )}
                </section>
            )}
        </>
    )
}

export default Jobs

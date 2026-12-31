import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState, Loading } from "../../../ui/Status"
import { createApplication, listApplications } from "../../applications/services/applications.api"
import { salaryOf, toApplication } from "../listing"
import { searchJobs } from "../services/jobs.api"

const panel = "rounded-2xl border border-slate-800 bg-[#0f172a] p-6"
const field = "w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
const primary = "cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-wait disabled:opacity-60"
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
            <div>
                <h2 className="break-words font-semibold">{job.title}</h2>
                <p className="break-words text-sm text-slate-300">{job.company}</p>
            </div>
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="break-words">{places || "Anywhere"}</span>
                {job.employmentType && <span>{job.employmentType}</span>}
                {job.seniority.length > 0 && <span>{job.seniority.join(", ")}</span>}
                {salary && <span className="text-emerald-300">{salary}</span>}
            </p>
            {job.excerpt && <p className="line-clamp-3 break-words text-sm text-slate-400">{job.excerpt}</p>}
            <p className="text-xs text-slate-500">
                {job.postedAt && <>Posted {new Date(job.postedAt).toLocaleDateString()} · </>}
                Source: Himalayas
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-4 text-sm">
                {/* Their terms: the apply link is used exactly as given. */}
                <a href={job.url} target="_blank" rel="noopener noreferrer" aria-label={`Apply on Himalayas: ${job.title}`} className={primary}>Apply on Himalayas</a>
                {saved ? (
                    <Link to="/applications" className="text-emerald-300 hover:text-emerald-200">In your tracker</Link>
                ) : (
                    <button type="button" disabled={saving} onClick={() => onSave(job)} aria-label={`Save to tracker: ${job.title}`} className="cursor-pointer text-sky-400 hover:text-sky-300 disabled:opacity-60">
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
        } catch (err) {
            setError(message(err))
        } finally {
            setSavingId("")
        }
    }

    return (
        <>
            <h1 className="text-3xl font-black tracking-tight">Jobs</h1>
            <p className="mt-2 max-w-2xl text-slate-400">
                Remote jobs only, listed by{" "}
                <a href="https://himalayas.app" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:text-sky-300">Himalayas</a>.
                ATSync does not check the listings.
            </p>

            <form role="search" onSubmit={submit} className={`mt-6 flex flex-col gap-4 md:flex-row md:items-end ${panel}`}>
                <label className="block flex-1 text-sm text-slate-300">
                    Role or skill
                    <input type="search" value={form.q} maxLength={100} onChange={(e) => setForm({ ...form, q: e.target.value })} className={`mt-1.5 ${field}`} />
                </label>
                <label className="block text-sm text-slate-300">
                    Country you work from
                    <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={`mt-1.5 ${field}`}>
                        {COUNTRIES.map(([ code, name ]) => <option key={code} value={code}>{name}</option>)}
                    </select>
                </label>
                <label className="flex items-center gap-2 py-2.5 text-sm text-slate-300">
                    <input type="checkbox" checked={form.worldwide} onChange={(e) => setForm({ ...form, worldwide: e.target.checked })} className="h-4 w-4 accent-sky-500" />
                    Include worldwide jobs
                </label>
                <button type="submit" disabled={busy} className={primary}>Search</button>
            </form>

            <Alert message={error} className="mt-6" />

            {!result ? (
                busy ? <Loading title="Finding jobs..." /> : <ErrorState title="Could not load jobs" onRetry={() => load({ ...form, q: form.q.trim() })} />
            ) : (
                <section aria-label="Listings" aria-busy={busy} className="mt-8">
                    <p role="status" className="text-sm text-slate-500">
                        {busy ? "Searching..." : `${result.total.toLocaleString("en-US")} ${result.total === 1 ? "listing" : "listings"}, newest first`}
                    </p>
                    {result.jobs.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-400">Nothing matched. Try a broader word or include worldwide jobs.</p>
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

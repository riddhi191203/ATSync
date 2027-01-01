import { useCallback, useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState } from "../../../ui/Status"
import EmptyState from "../../../ui/EmptyState"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import { control, primary } from "../../../ui/styles"
import { toast } from "../../../ui/toast"
import ApplicationCard from "../components/ApplicationCard"
import ApplicationForm from "../components/ApplicationForm"
import * as api from "../services/applications.api"
import { isDue, STAGES } from "../stages"

const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."

const Applications = () => {
    useSeo({ title: "Applications", description: "Track your job applications.", canonicalPath: "/applications", robots: "noindex,nofollow" })

    const location = useLocation()
    const navigate = useNavigate()
    const [applications, setApplications] = useState(null)
    const [error, setError] = useState("")
    const [view, setView] = useState("list")
    const [filter, setFilter] = useState("all")
    const [query, setQuery] = useState("")
    // null: form closed. A report can open it already filled in.
    const [editing, setEditing] = useState(location.state?.prefill ?? null)

    const load = useCallback(
        () => api.listApplications()
            .then((result) => {
                setApplications(result.applications)
                setError("")
            })
            .catch((err) => setError(message(err))),
        []
    )

    useEffect(() => {
        load()
    }, [load])

    // Forget the prefill, so a reload does not open the form again.
    useEffect(() => {
        if (location.state?.prefill) navigate(location.pathname, { replace: true, state: null })
    }, [location, navigate])

    const run = async (action, done) => {
        setError("")
        try {
            await action()
            if (done) toast(done)
            await load()
        } catch (err) {
            setError(message(err))
        }
    }

    const move = (application, stage) => run(() => api.updateApplication(application._id, { stage }))
    const remove = (application) => run(() => api.deleteApplication(application._id), "Application deleted.")

    const edit = async (application) => {
        setError("")
        try {
            setEditing((await api.getApplication(application._id)).application)
            window.scrollTo({ top: 0 })
        } catch (err) {
            setError(message(err))
        }
    }

    const save = async (fields) => {
        if (editing._id) await api.updateApplication(editing._id, fields)
        else await api.createApplication(fields)
        toast("Application saved.")
        setEditing(null)
        await load()
    }

    if (!applications) {
        return error
            ? <ErrorState title="Could not load your applications" text={error} onRetry={load} />
            : <PageSkeleton label="Loading applications" />
    }

    const wanted = query.trim().toLowerCase()
    const found = applications.filter((a) => !wanted || `${a.jobTitle} ${a.company}`.toLowerCase().includes(wanted))
    const card = (application) => (
        <ApplicationCard key={application._id} application={application} onMove={move} onEdit={edit} onDelete={remove} />
    )
    const due = applications.filter(isDue).length
    const shown = found.filter((a) => filter === "all" || (filter === "due" ? isDue(a) : a.stage === filter))
    const toggle = (id, label) => (
        <button
            type="button"
            onClick={() => setView(id)}
            aria-pressed={view === id}
            className={`cursor-pointer rounded-lg px-4 py-2 text-sm ${view === id ? "bg-primary font-semibold text-white" : "text-muted hover:text-fg"}`}
        >
            {label}
        </button>
    )

    return (
        <>
            <PageHeader title="Applications" description="Keep track of where you have applied and when to follow up.">
                {!editing && (
                    <button type="button" onClick={() => setEditing({})} className={`shrink-0 ${primary}`}>Add application</button>
                )}
            </PageHeader>

            {editing && (
                <div className="mb-6">
                    <ApplicationForm key={editing._id ?? "new"} initial={editing} onSave={save} onCancel={() => setEditing(null)} />
                </div>
            )}

            <Alert message={error} className="mb-6" />

            {applications.length === 0 ? (
                <EmptyState title="No applications yet." text="Add one here, or use “Track this job” on a report or a job listing." />
            ) : (
                <>
                    <ul aria-label="Applications by stage" className="mb-6 grid grid-cols-3 gap-2 md:grid-cols-6">
                        {STAGES.map((stage) => (
                            <li key={stage.id} className="rounded-lg border border-line bg-card px-3 py-2">
                                <p className="text-lg font-semibold">{applications.filter((a) => a.stage === stage.id).length}</p>
                                <p className="truncate text-xs text-muted">{stage.label}</p>
                            </li>
                        ))}
                    </ul>
                    <input type="search" aria-label="Search applications" placeholder="Search by job title or company" value={query} onChange={(e) => setQuery(e.target.value)} className={`mb-4 w-full sm:max-w-sm ${control}`} />
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div role="group" aria-label="View" className="flex rounded-xl border border-line bg-card p-1">
                            {toggle("list", "List")}
                            {toggle("board", "Board")}
                        </div>
                        {view === "list" && (
                            <select aria-label="Show" value={filter} onChange={(e) => setFilter(e.target.value)} className={control}>
                                <option value="all">All ({applications.length})</option>
                                <option value="due">Follow-up due ({due})</option>
                                {STAGES.map((stage) => (
                                    <option key={stage.id} value={stage.id}>{stage.label} ({applications.filter((a) => a.stage === stage.id).length})</option>
                                ))}
                            </select>
                        )}
                    </div>

                    {due > 0 && <p className="mt-4 text-sm text-warning">{due === 1 ? "1 follow-up is due." : `${due} follow-ups are due.`}</p>}

                    {view === "list" ? (
                        shown.length === 0
                            ? <p className="mt-6 text-sm text-muted">Nothing to show here.</p>
                            : <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{shown.map(card)}</ul>
                    ) : (
                        // Columns sit side by side on wide screens and stack on a phone.
                        <div className="mt-6 flex flex-col gap-6 md:flex-row md:overflow-x-auto md:pb-4">
                            {STAGES.map((stage) => {
                                const inStage = found.filter((a) => a.stage === stage.id)
                                return (
                                    <section key={stage.id} aria-label={stage.label} className="md:w-64 md:shrink-0">
                                        <h2 className="mb-3 text-sm font-semibold text-fg-soft">{stage.label} <span className="text-muted">{inStage.length}</span></h2>
                                        <ul className="space-y-3">{inStage.map(card)}</ul>
                                    </section>
                                )
                            })}
                        </div>
                    )}
                </>
            )}
        </>
    )
}

export default Applications

import { useCallback, useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState, Loading } from "../../../ui/Status"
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

    const run = async (action) => {
        setError("")
        try {
            await action()
            await load()
        } catch (err) {
            setError(message(err))
        }
    }

    const move = (application, stage) => run(() => api.updateApplication(application._id, { stage }))
    const remove = (application) => run(() => api.deleteApplication(application._id))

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
        setEditing(null)
        await load()
    }

    if (!applications) {
        return error
            ? <ErrorState title="Could not load your applications" text={error} onRetry={load} />
            : <Loading title="Loading applications..." />
    }

    const card = (application) => (
        <ApplicationCard key={application._id} application={application} onMove={move} onEdit={edit} onDelete={remove} />
    )
    const due = applications.filter(isDue).length
    const shown = applications.filter((a) => filter === "all" || (filter === "due" ? isDue(a) : a.stage === filter))
    const toggle = (id, label) => (
        <button
            type="button"
            onClick={() => setView(id)}
            aria-pressed={view === id}
            className={`cursor-pointer rounded-lg px-4 py-2 text-sm ${view === id ? "bg-sky-500 font-semibold text-white" : "text-slate-400 hover:text-white"}`}
        >
            {label}
        </button>
    )

    return (
        <>
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight">Applications</h1>
                    <p className="mt-2 max-w-xl text-slate-400">Keep track of where you have applied and when to follow up.</p>
                </div>
                {!editing && (
                    <button type="button" onClick={() => setEditing({})} className="cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-400">
                        Add application
                    </button>
                )}
            </div>

            {editing && (
                <div className="mt-8">
                    <ApplicationForm key={editing._id ?? "new"} initial={editing} onSave={save} onCancel={() => setEditing(null)} />
                </div>
            )}

            <Alert message={error} className="mt-6" />

            {applications.length === 0 ? (
                <p className="mt-8 rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-500">No applications yet.</p>
            ) : (
                <>
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                        <div role="group" aria-label="View" className="flex rounded-xl border border-slate-800 bg-[#0f172a] p-1">
                            {toggle("list", "List")}
                            {toggle("board", "Board")}
                        </div>
                        {view === "list" && (
                            <select aria-label="Show" value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-slate-700 bg-[#0f172a] px-4 py-2 text-sm text-white">
                                <option value="all">All ({applications.length})</option>
                                <option value="due">Follow-up due ({due})</option>
                                {STAGES.map((stage) => (
                                    <option key={stage.id} value={stage.id}>{stage.label} ({applications.filter((a) => a.stage === stage.id).length})</option>
                                ))}
                            </select>
                        )}
                    </div>

                    {due > 0 && <p className="mt-4 text-sm text-amber-300">{due === 1 ? "1 follow-up is due." : `${due} follow-ups are due.`}</p>}

                    {view === "list" ? (
                        shown.length === 0
                            ? <p className="mt-6 text-sm text-slate-500">Nothing to show here.</p>
                            : <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{shown.map(card)}</ul>
                    ) : (
                        // Columns sit side by side on wide screens and stack on a phone.
                        <div className="mt-6 flex flex-col gap-6 md:flex-row md:overflow-x-auto md:pb-4">
                            {STAGES.map((stage) => {
                                const inStage = applications.filter((a) => a.stage === stage.id)
                                return (
                                    <section key={stage.id} aria-label={stage.label} className="md:w-64 md:shrink-0">
                                        <h2 className="mb-3 text-sm font-semibold text-slate-300">{stage.label} <span className="text-slate-500">{inStage.length}</span></h2>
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

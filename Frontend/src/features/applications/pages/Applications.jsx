import { useCallback, useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { motion as Motion } from "framer-motion"
import { Briefcase, CalendarClock, Columns3, LayoutGrid, Plus, Search, Table2 } from "lucide-react"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState } from "../../../ui/Status"
import EmptyState from "../../../ui/EmptyState"
import { EASE_ARCHITECT } from "../../../ui/motion"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import { control, primary } from "../../../ui/styles"
import { toast } from "../../../ui/toast"
import Pipeline from "../../../ui/Pipeline"
import ApplicationCard from "../components/ApplicationCard"
import ApplicationDetails from "../components/ApplicationDetails"
import ApplicationTable from "../components/ApplicationTable"
import ApplicationForm from "../components/ApplicationForm"
import * as api from "../services/applications.api"
import { isDue, STAGES } from "../stages"

const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."

const STAGE_DOT = {
    saved: "bg-line-strong",
    applied: "bg-fg-soft/70",
    interview: "bg-warning",
    offer: "bg-primary",
    rejected: "bg-danger/75",
    withdrawn: "bg-muted/50",
}

const Applications = () => {
    useSeo({
        title: "Applications",
        description: "Track your job applications.",
        canonicalPath: "/applications",
        robots: "noindex,nofollow",
    })

    const location = useLocation()
    const navigate = useNavigate()
    const [applications, setApplications] = useState(null)
    const [error, setError] = useState("")
    const [view, setView] = useState("list")
    const [filter, setFilter] = useState("all")
    const [query, setQuery] = useState("")
    const [opened, setOpened] = useState(null)
    const [editing, setEditing] = useState(location.state?.prefill ?? null)

    const load = useCallback(
        () =>
            api.listApplications()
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
        setOpened(null)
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
    const found = applications.filter(
        (a) => !wanted || `${a.jobTitle} ${a.company}`.toLowerCase().includes(wanted)
    )
    const card = (application, drag) => (
        <ApplicationCard
            key={application._id}
            application={application}
            onMove={move}
            onEdit={edit}
            onDelete={remove}
            onOpen={setOpened}
            drag={drag}
        />
    )
    const dragged = (application) => ({
        draggable: true,
        onDragStart: (event) => event.dataTransfer.setData("text/plain", application._id),
    })
    const drop = (stage) => (event) => {
        event.preventDefault()
        const application = applications.find((a) => a._id === event.dataTransfer.getData("text/plain"))
        if (application && application.stage !== stage) move(application, stage)
    }
    const due = applications.filter(isDue).length
    const shown = found.filter((a) => filter === "all" || (filter === "due" ? isDue(a) : a.stage === filter))

    const VIEWS = [
        { id: "list", label: "List", Icon: LayoutGrid },
        { id: "table", label: "Table", Icon: Table2 },
        { id: "board", label: "Board", Icon: Columns3 },
    ]

    return (
        <>
            <PageHeader
                eyebrow="Career Pipeline"
                title="Applications"
                description="Manage every role from saved draft to offer, track follow-ups and move items across stages."
            >
                {!editing && applications.length > 0 && (
                    <button type="button" onClick={() => setEditing({})} className={primary}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add application
                    </button>
                )}
            </PageHeader>

            {editing && (
                <div className="mb-6">
                    <ApplicationForm
                        key={editing._id ?? "new"}
                        initial={editing}
                        onSave={save}
                        onCancel={() => setEditing(null)}
                    />
                </div>
            )}

            <Alert message={error} className="mb-6" />

            {opened && (
                <ApplicationDetails application={opened} onClose={() => setOpened(null)} onEdit={edit} />
            )}

            {applications.length === 0 ? (
                <EmptyState
                    icon={Briefcase}
                    title="No applications yet."
                    text="Add one here, or click “Track this job” on any analysis report or remote job listing."
                >
                    <button type="button" onClick={() => setEditing({})} className={primary}>
                        Add application
                    </button>
                </EmptyState>
            ) : (
                <>
                    <div className="mb-6 rounded-lg border border-line bg-card p-4 sm:p-5">
                        <Pipeline
                            applications={applications}
                            selected={filter}
                            onSelect={(stage) => {
                                setFilter(stage)
                                if (view === "board") setView("list")
                            }}
                        />
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                aria-label="Search applications"
                                placeholder="Search title or company…"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                className={`w-full pl-9 ${control}`}
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div
                                role="group"
                                aria-label="View"
                                className="relative inline-flex rounded-md border border-line bg-subtle/60 p-0.5"
                            >
                                {VIEWS.map((viewItem) => {
                                    const active = view === viewItem.id
                                    const ViewIcon = viewItem.Icon
                                    return (
                                        <button
                                            key={viewItem.id}
                                            type="button"
                                            onClick={() => setView(viewItem.id)}
                                            aria-pressed={active}
                                            className={`relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-medium transition-colors ${
                                                active ? "text-on-primary" : "text-muted hover:text-fg"
                                            }`}
                                        >
                                            {active && (
                                                <Motion.span
                                                    layoutId="app-view-pill"
                                                    transition={{ duration: 0.2, ease: EASE_ARCHITECT }}
                                                    className="absolute inset-0 -z-10 rounded-[4px] bg-primary"
                                                />
                                            )}
                                            <ViewIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                            {viewItem.label}
                                        </button>
                                    )
                                })}
                            </div>

                            {view !== "board" && (
                                <select
                                    aria-label="Show"
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                    className={`${control} !py-1.5 text-xs`}
                                >
                                    <option value="all">All ({applications.length})</option>
                                    <option value="due">Follow-up due ({due})</option>
                                    {STAGES.map((stage) => (
                                        <option key={stage.id} value={stage.id}>
                                            {stage.label} ({applications.filter((a) => a.stage === stage.id).length})
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                    </div>

                    {due > 0 && (
                        <p className="mt-4 inline-flex items-center gap-2 rounded-md border border-warning/30 bg-warning-soft px-3 py-1.5 text-xs font-medium text-warning">
                            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                            {due === 1 ? "1 follow-up is due." : `${due} follow-ups are due.`}
                        </p>
                    )}

                    {view !== "board" ? (
                        shown.length === 0 ? (
                            <p className="mt-6 text-sm text-muted">Nothing to show here.</p>
                        ) : view === "table" ? (
                            <ApplicationTable
                                applications={shown}
                                onMove={move}
                                onEdit={edit}
                                onOpen={setOpened}
                            />
                        ) : (
                            <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {shown.map((a) => card(a))}
                            </ul>
                        )
                    ) : (
                        <div className="studio-scroll mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3 2xl:flex 2xl:overflow-x-auto 2xl:pb-4">
                            {STAGES.map((stage) => {
                                const inStage = found.filter((a) => a.stage === stage.id)
                                return (
                                    <section
                                        key={stage.id}
                                        aria-label={stage.label}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={drop(stage.id)}
                                        className="flex flex-col rounded-lg border border-line bg-subtle/45 p-3 2xl:w-[16rem] 2xl:shrink-0"
                                    >
                                        <h2 className="mb-3 flex items-center justify-between px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-soft">
                                            <span className="flex items-center gap-2">
                                                <span className={`h-2 w-2 rounded-[1px] ${STAGE_DOT[stage.id]}`} />
                                                {stage.label}
                                            </span>
                                            <span className="font-mono text-[11px] font-medium text-muted">
                                                {inStage.length}
                                            </span>
                                        </h2>
                                        <ul className="min-h-16 flex-1 space-y-3">
                                            {inStage.length === 0 ? (
                                                <li className="flex h-16 items-center justify-center rounded-md border border-dashed border-line text-[11px] text-muted">
                                                    Drop here
                                                </li>
                                            ) : (
                                                inStage.map((a) => card(a, dragged(a)))
                                            )}
                                        </ul>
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

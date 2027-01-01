import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState } from "../../../ui/Status"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import { toast } from "../../../ui/toast"
import * as api from "../services/practice.api"
import { field, panel, primary, textLink } from "../../../ui/styles"
import { message } from "../ui"

const Practice = () => {
    useSeo({ title: "Practice", description: "Practise interview answers and get feedback.", canonicalPath: "/practice", robots: "noindex,nofollow" })

    const navigate = useNavigate()
    const [sessions, setSessions] = useState(null)
    const [error, setError] = useState("")
    const [form, setForm] = useState({ role: "", jobDescription: "", type: "mixed" })
    const [starting, setStarting] = useState(false)
    const [startError, setStartError] = useState("")

    const load = useCallback(
        () => api.listSessions()
            .then((result) => {
                setSessions(result.sessions)
                setError("")
            })
            .catch((err) => setError(message(err))),
        []
    )

    useEffect(() => {
        load()
    }, [load])

    const set = (name) => (event) => setForm((current) => ({ ...current, [name]: event.target.value }))

    const start = async (event) => {
        event.preventDefault()
        setStartError("")
        if (!form.role.trim()) return setStartError("Enter the role you want to practise for.")

        setStarting(true)
        try {
            const { session } = await api.createSession(form)
            navigate(`/practice/${session._id}`)
        } catch (err) {
            setStartError(message(err))
            setStarting(false)
        }
    }

    const remove = async (id) => {
        try {
            await api.deleteSession(id)
            toast("Session deleted.")
            await load()
        } catch (err) {
            setError(message(err))
        }
    }

    if (!sessions) {
        return error
            ? <ErrorState title="Could not load your practice sessions" text={error} onRetry={load} />
            : <PageSkeleton label="Loading practice" />
    }

    return (
        <>
            <PageHeader title="Interview practice" description="Type your answers and get feedback against a scoring guide you can see. To practise the questions from a report, open it and choose “Practise these questions”." />

            <Alert message={error} className="mb-6" />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                <form onSubmit={start} noValidate aria-label="New practice session" className={panel}>
                    <h2 className="text-lg font-semibold">Practise for a role</h2>
                    <div className="mt-4 space-y-4 text-sm text-fg-soft">
                        <label className="block">Role<input value={form.role} maxLength={150} onChange={set("role")} placeholder="React Developer" className={`mt-1.5 ${field}`} /></label>
                        <label className="block">
                            Questions
                            <select value={form.type} onChange={set("type")} className={`mt-1.5 ${field}`}>
                                <option value="mixed">Technical and behavioural</option>
                                <option value="technical">Technical only</option>
                                <option value="behavioral">Behavioural only</option>
                            </select>
                        </label>
                        <label className="block">Job description (optional)<textarea rows={4} value={form.jobDescription} maxLength={10000} onChange={set("jobDescription")} className={`mt-1.5 ${field}`} /></label>
                    </div>
                    <Alert message={startError} className="mt-4" />
                    <button type="submit" disabled={starting} className={`mt-5 ${primary}`}>{starting ? "Writing questions..." : "Start practice"}</button>
                </form>

                <section aria-label="Past sessions" className={panel}>
                    <h2 className="text-lg font-semibold">Past sessions</h2>
                    {sessions.length === 0 && <p className="mt-3 text-sm text-muted">No practice sessions yet. Start one to see it here.</p>}
                    <ul className="mt-2 divide-y divide-line">
                        {sessions.map((session) => (
                            <li key={session._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <Link to={`/practice/${session._id}`} className="break-words font-medium text-link hover:text-link">{session.role}</Link>
                                    <p className="text-xs text-muted">
                                        {new Date(session.createdAt).toLocaleDateString()} · {session.answered} of {session.total} assessed
                                        {session.averageScore !== null && ` · average ${session.averageScore}%`}
                                    </p>
                                    <div aria-hidden className="mt-1.5 h-1.5 w-40 max-w-full rounded-full bg-subtle">
                                        <div className="h-1.5 rounded-full bg-primary" style={{ width: `${session.total ? (session.answered / session.total) * 100 : 0}%` }} />
                                    </div>
                                </div>
                                <Link to={`/practice/${session._id}`} aria-label={`${session.answered < session.total ? "Resume" : "Review"} ${session.role}`} className={textLink}>
                                    {session.answered < session.total ? "Resume" : "Review"}
                                </Link>
                                <ConfirmButton label="Delete" question="Delete this session?" onConfirm={() => remove(session._id)} />
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </>
    )
}

export default Practice

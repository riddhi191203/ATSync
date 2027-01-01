import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"
import { ArrowRight, Mic } from "lucide-react"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState } from "../../../ui/Status"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import { toast } from "../../../ui/toast"
import * as api from "../services/practice.api"
import { eyebrow, field, panel, primary, textLink } from "../../../ui/styles"
import { message } from "../ui"

const Practice = () => {
    useSeo({
        title: "Practice",
        description: "Practise interview answers and get feedback.",
        canonicalPath: "/practice",
        robots: "noindex,nofollow",
    })

    const navigate = useNavigate()
    const [sessions, setSessions] = useState(null)
    const [error, setError] = useState("")
    const [form, setForm] = useState({ role: "", jobDescription: "", type: "mixed" })
    const [starting, setStarting] = useState(false)
    const [startError, setStartError] = useState("")

    const load = useCallback(
        () =>
            api.listSessions()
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
            <PageHeader
                eyebrow="Interview Studio"
                title="Interview practice"
                description="Draft written answers and receive criterion-by-criterion feedback against a transparent rubric. To practise questions from a specific report, open it and choose “Practise these questions”."
            />

            <Alert message={error} className="mb-6" />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                <form onSubmit={start} noValidate aria-label="New practice session" className={panel}>
                    <p className={eyebrow}>New session</p>
                    <h2 className="mt-0.5 font-display text-2xl text-fg">Practise for a role</h2>
                    <div className="mt-5 space-y-4 text-sm font-medium text-fg">
                        <label className="block">
                            Role
                            <input
                                value={form.role}
                                maxLength={150}
                                onChange={set("role")}
                                placeholder="React Developer"
                                className={`mt-1.5 font-normal ${field}`}
                            />
                        </label>
                        <label className="block">
                            Questions
                            <select value={form.type} onChange={set("type")} className={`mt-1.5 font-normal ${field}`}>
                                <option value="mixed">Technical and behavioural</option>
                                <option value="technical">Technical only</option>
                                <option value="behavioral">Behavioural only</option>
                            </select>
                        </label>
                        <label className="block">
                            Job description (optional)
                            <textarea
                                rows={5}
                                value={form.jobDescription}
                                maxLength={10000}
                                placeholder="Paste a posting to tailor the questions…"
                                onChange={set("jobDescription")}
                                className={`mt-1.5 font-normal ${field}`}
                            />
                        </label>
                    </div>
                    <Alert message={startError} className="mt-4" />
                    <button type="submit" disabled={starting} className={`mt-5 w-full ${primary}`}>
                        <Mic className="h-4 w-4" aria-hidden="true" />
                        {starting ? "Writing questions..." : "Start practice"}
                    </button>
                </form>

                <section aria-label="Past sessions" className={panel}>
                    <p className={eyebrow}>Session history</p>
                    <h2 className="mt-0.5 font-display text-2xl text-fg">Past sessions</h2>
                    {sessions.length === 0 && (
                        <p className="mt-4 text-sm text-muted">
                            No practice sessions yet. Start one on the left to build your history.
                        </p>
                    )}
                    <ul className="mt-4 divide-y divide-line border-t border-line">
                        {sessions.map((session) => {
                            const pct = session.total ? (session.answered / session.total) * 100 : 0
                            const done = session.answered >= session.total
                            return (
                                <li key={session._id} className="py-4">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="min-w-0 flex-1">
                                            <Link
                                                to={`/practice/${session._id}`}
                                                className="break-words text-[15px] font-semibold text-fg hover:text-link hover:underline"
                                            >
                                                {session.role}
                                            </Link>
                                            <p className="mt-0.5 font-mono text-[11px] text-muted">
                                                {new Date(session.createdAt).toLocaleDateString()}: {session.answered} of {session.total} assessed
                                                {session.averageScore !== null && `, average ${session.averageScore}%`}
                                            </p>
                                        </div>
                                        {session.averageScore !== null && (
                                            <span className="font-display text-3xl leading-none text-link">
                                                {session.averageScore}%
                                            </span>
                                        )}
                                    </div>
                                    <div aria-hidden="true" className="mt-2.5 h-1.5 w-full rounded-[2px] bg-subtle">
                                        <div
                                            className="h-1.5 rounded-[2px] bg-primary transition-all duration-300"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                                        <Link
                                            to={`/practice/${session._id}`}
                                            aria-label={`${done ? "Review" : "Continue"} ${session.role}`}
                                            className={textLink}
                                        >
                                            {done ? "Review" : "Continue"}
                                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                        </Link>
                                        <ConfirmButton
                                            label="Delete"
                                            question="Delete this session?"
                                            onConfirm={() => remove(session._id)}
                                            className="!text-xs"
                                        />
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            </div>
        </>
    )
}

export default Practice

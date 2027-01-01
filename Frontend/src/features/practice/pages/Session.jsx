import { useCallback, useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState } from "../../../ui/Status"
import { PageSkeleton } from "../../../ui/Skeleton"
import * as api from "../services/practice.api"
import { field, panel, primary, secondary } from "../../../ui/styles"
import { message } from "../ui"

const MIN_ANSWER = 20
const MAX_ANSWER = 3000

const Feedback = ({ feedback, rubric, sampleAnswer }) => (
    <div className="mt-5 space-y-4 rounded-xl border border-line-strong bg-page p-4 text-sm">
        <p className="text-lg font-bold">{feedback.score}%</p>
        <ul className="space-y-3">
            {feedback.criteria.map((item) => (
                <li key={item.id}>
                    <p className="font-semibold">
                        {rubric.criteria.find((c) => c.id === item.id)?.label ?? item.id}: {item.points} of {rubric.maxPoints}
                    </p>
                    <p className="text-muted">{item.reason}</p>
                    {item.quote && <p className="break-words text-xs text-muted">You wrote: “{item.quote}”</p>}
                </li>
            ))}
        </ul>
        {[ [ "What worked", feedback.strengths ], [ "What to improve", feedback.improvements ] ].map(([ title, items ]) => items.length > 0 && (
            <div key={title}>
                <p className="font-semibold">{title}</p>
                <ul className="list-disc pl-5 text-muted">{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
        ))}
        {sampleAnswer && (
            <details>
                <summary className="cursor-pointer text-link">See the sample answer from your report</summary>
                <p className="mt-2 text-muted">{sampleAnswer}</p>
            </details>
        )}
    </div>
)

const kindName = (kind) => (kind === "behavioral" ? "Behavioural" : kind === "technical" ? "Technical" : kind)

/** What the assessed answers add up to. */
const Summary = ({ questions, rubric }) => {
    const assessed = questions.filter((q) => q.feedback)
    const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length
    if (!assessed.length) return null

    return (
        <section aria-label="Session summary" className={`mt-6 ${panel}`}>
            <h2 className="font-semibold">So far: {Math.round(mean(assessed.map((q) => q.feedback.score)))}% average over {assessed.length} assessed</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                {rubric.criteria.map((criterion) => {
                    const points = assessed.flatMap((q) => q.feedback.criteria.filter((c) => c.id === criterion.id).map((c) => c.points))
                    return points.length > 0 && (
                        <li key={criterion.id} className="flex justify-between gap-3">
                            <span className="text-muted">{criterion.label}</span>
                            <span>{mean(points).toFixed(1)} of {rubric.maxPoints}</span>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}

const Question = ({ item, number, rubric, sessionId, onAssessed, hidden }) => {
    const [answer, setAnswer] = useState(item.answer ?? "")
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")
    // Feedback belongs to the answer that was assessed, not to one being rewritten.
    const changed = item.feedback && answer.trim() !== item.answer

    const submit = async (event) => {
        event.preventDefault()
        setError("")
        if (answer.trim().length < MIN_ANSWER) return setError(`Write at least ${MIN_ANSWER} characters.`)

        setBusy(true)
        try {
            onAssessed((await api.sendAnswer(sessionId, item._id, answer)).session)
        } catch (err) {
            setError(message(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <li hidden={hidden} className={panel}>
            <p className="text-sm font-semibold text-link">Question {number}, {kindName(item.kind)}</p>
            <h2 className="mt-2 font-semibold">{item.question}</h2>
            {item.intention && <p className="mt-1 text-sm text-muted">What it tests: {item.intention}</p>}

            <form onSubmit={submit} className="mt-4">
                <textarea aria-label={`Your answer to question ${number}`} rows={6} value={answer} maxLength={MAX_ANSWER} onChange={(e) => setAnswer(e.target.value)} className={field} />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-muted">{answer.length} / {MAX_ANSWER}</span>
                    <button type="submit" disabled={busy} className={primary}>
                        {busy ? "Assessing..." : item.feedback ? "Assess again" : "Get feedback"}
                    </button>
                </div>
            </form>

            <Alert message={error} className="mt-4" />
            {changed && <p className="mt-4 text-sm text-warning">You have changed this answer. The feedback below is for the earlier one.</p>}
            {item.feedback && <Feedback feedback={item.feedback} rubric={rubric} sampleAnswer={item.sampleAnswer} />}
        </li>
    )
}

const Session = () => {
    const { sessionId } = useParams()
    const [data, setData] = useState(null)
    const [error, setError] = useState("")
    const [index, setIndex] = useState(0)

    useSeo({ title: "Practice session", description: "Practise interview answers.", canonicalPath: `/practice/${sessionId}`, robots: "noindex,nofollow" })

    const load = useCallback(
        () => api.getSession(sessionId)
            .then((result) => {
                setData(result)
                setError("")
            })
            .catch((err) => setError(message(err))),
        [ sessionId ]
    )

    useEffect(() => {
        load()
    }, [load])

    // Never show another session under this address.
    if (data?.session._id !== sessionId) {
        return error
            ? <ErrorState title="Could not load this session" text={error} onRetry={load}><Link to="/practice" className="rounded-xl border border-line-strong px-5 py-2.5 text-sm text-fg-soft">All sessions</Link></ErrorState>
            : <PageSkeleton label="Loading session" />
    }

    const { session, rubric } = data
    const count = session.questions.length
    const at = Math.min(index, count - 1)
    const assessed = session.questions.filter((q) => q.feedback).length

    return (
        <>
            <Link to="/practice" className="inline-flex min-h-6 items-center gap-1 text-sm text-muted hover:text-link"><span aria-hidden className="material-symbols-outlined !text-[16px]">arrow_back</span>All sessions</Link>
            <h1 className="mt-3 break-words text-2xl font-semibold tracking-tight">{session.role}</h1>

            <details open={assessed === 0} className={`mt-6 ${panel}`}>
                <summary className="cursor-pointer text-lg font-semibold">How your answers are scored</summary>
                <ul className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                    {rubric.criteria.map((c) => (
                        <li key={c.id}>
                            <p className="font-semibold">{c.label}</p>
                            <p className="text-muted">{c.description}</p>
                        </li>
                    ))}
                </ul>
                <p className="mt-4 text-xs text-muted">
                    Each is rated: {rubric.scale.join(", ")}. The score is the total out of {rubric.criteria.length * rubric.maxPoints}.
                    Your answer is sent to Google’s Gemini to be assessed, and its ratings can be wrong.
                </p>
            </details>

            <Summary questions={session.questions} rubric={rubric} />

            <nav aria-label="Questions" className="mt-6 flex flex-wrap gap-2">
                {session.questions.map((item, n) => (
                    <button
                        key={item._id}
                        type="button"
                        onClick={() => setIndex(n)}
                        aria-current={n === at ? "step" : undefined}
                        aria-label={`Question ${n + 1}${item.feedback ? ", assessed" : ""}`}
                        className={`flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 text-sm font-semibold ${n === at ? "border-primary bg-primary text-on-primary" : "border-line-strong text-fg-soft hover:border-primary"}`}
                    >
                        {n + 1}{item.feedback && <span aria-hidden>✓</span>}
                    </button>
                ))}
            </nav>
            <p className="mt-3 text-sm text-muted">Question {at + 1} of {count}, {assessed} assessed</p>

            {/* All stay mounted, so a half-written answer survives moving between them. */}
            <ol className="mt-3">
                {session.questions.map((item, n) => (
                    <Question key={item._id} hidden={n !== at} item={item} number={n + 1} rubric={rubric} sessionId={session._id} onAssessed={(updated) => setData({ session: updated, rubric })} />
                ))}
            </ol>

            <div className="mt-4 flex justify-between gap-3">
                <button type="button" disabled={at === 0} onClick={() => setIndex(at - 1)} className={secondary}>Previous</button>
                <button type="button" disabled={at >= count - 1} onClick={() => setIndex(at + 1)} className={secondary}>Next</button>
            </div>
        </>
    )
}

export default Session

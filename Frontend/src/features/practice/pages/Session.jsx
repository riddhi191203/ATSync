import { useCallback, useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { ArrowLeft, ArrowRight, Check, ChevronDown } from "lucide-react"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState } from "../../../ui/Status"
import { PageSkeleton } from "../../../ui/Skeleton"
import * as api from "../services/practice.api"
import { eyebrow, field, panel, primary, secondary } from "../../../ui/styles"
import { message } from "../ui"

const MIN_ANSWER = 20
const MAX_ANSWER = 3000

const Feedback = ({ feedback, rubric, sampleAnswer }) => (
    <div className="mt-6 overflow-hidden rounded-lg border border-line-strong bg-page text-sm">
        <div className="flex items-center justify-between border-b border-line bg-subtle/60 px-4 py-3">
            <span className={eyebrow}>Rubric evaluation</span>
            <span className="font-display text-3xl leading-none text-link">{feedback.score}%</span>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
            <ul className="divide-y divide-line border-y border-line">
                {feedback.criteria.map((item) => (
                    <li key={item.id} className="py-3">
                        <div className="flex items-baseline justify-between gap-2">
                            <p className="font-semibold text-fg">
                                {rubric.criteria.find((c) => c.id === item.id)?.label ?? item.id}
                            </p>
                            <span className="font-mono text-xs text-link">
                                {item.points} / {rubric.maxPoints}
                            </span>
                        </div>
                        <p className="mt-1 text-fg-soft">{item.reason}</p>
                        {item.quote && (
                            <p className="mt-1.5 break-words text-xs text-muted">
                                You wrote: <span className="marked">“{item.quote}”</span>
                            </p>
                        )}
                    </li>
                ))}
            </ul>

            <div className="grid gap-4 sm:grid-cols-2">
                {[
                    ["What worked", feedback.strengths, "border-primary bg-accent-soft/25 text-link"],
                    ["What to improve", feedback.improvements, "border-warning bg-warning-soft/35 text-warning"],
                ].map(([title, items, accent]) =>
                    items.length > 0 && (
                        <div key={title} className={`rounded-r-md border-l-2 p-3 ${accent}`}>
                            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em]">
                                {title}
                            </p>
                            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-fg-soft">
                                {items.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    )
                )}
            </div>

            {sampleAnswer && (
                <details className="border-t border-line pt-3">
                    <summary className="cursor-pointer font-medium text-link hover:underline">
                        See the sample answer from your report
                    </summary>
                    <p className="mt-2 leading-relaxed text-fg-soft">{sampleAnswer}</p>
                </details>
            )}
        </div>
    </div>
)

const kindName = (kind) =>
    kind === "behavioral" ? "Behavioural" : kind === "technical" ? "Technical" : kind

const Summary = ({ questions, rubric }) => {
    const assessed = questions.filter((q) => q.feedback)
    const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length
    if (!assessed.length) return null

    return (
        <section aria-label="Session summary" className={`mt-5 ${panel}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
                <h2 className="font-semibold text-fg">
                    So far: {Math.round(mean(assessed.map((q) => q.feedback.score)))}% average over {assessed.length} assessed
                </h2>
                <span className={eyebrow}>Live rubric avg</span>
            </div>
            <ul className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                {rubric.criteria.map((criterion) => {
                    const points = assessed.flatMap((q) =>
                        q.feedback.criteria.filter((c) => c.id === criterion.id).map((c) => c.points)
                    )
                    return (
                        points.length > 0 && (
                            <li key={criterion.id} className="flex items-center justify-between gap-3 rounded-md border border-line bg-page px-3 py-2">
                                <span className="text-fg-soft">{criterion.label}</span>
                                <span className="font-mono text-xs font-medium text-link">
                                    {mean(points).toFixed(1)} / {rubric.maxPoints}
                                </span>
                            </li>
                        )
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
    const changed = item.feedback && answer.trim() !== item.answer

    const submit = async (event) => {
        event.preventDefault()
        setError("")
        if (answer.trim().length < MIN_ANSWER) {
            return setError(`Write at least ${MIN_ANSWER} characters.`)
        }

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
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-link">
                Question {number}, {kindName(item.kind)}
            </p>
            <h2 className="mt-2 font-display text-2xl leading-snug text-fg sm:text-[1.75rem]">
                {item.question}
            </h2>
            {item.intention && (
                <p className="mt-1.5 text-sm text-muted">What it tests: {item.intention}</p>
            )}

            <form onSubmit={submit} className="mt-5">
                <textarea
                    aria-label={`Your answer to question ${number}`}
                    rows={7}
                    value={answer}
                    maxLength={MAX_ANSWER}
                    placeholder="Structure your response with context, action and measurable result…"
                    onChange={(e) => setAnswer(e.target.value)}
                    className={`leading-relaxed ${field}`}
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-muted">
                        {answer.length} / {MAX_ANSWER}
                    </span>
                    <button type="submit" disabled={busy} className={primary}>
                        {busy ? "Assessing..." : item.feedback ? "Assess again" : "Get feedback"}
                    </button>
                </div>
            </form>

            <Alert message={error} className="mt-4" />
            {changed && (
                <p className="mt-4 rounded-md border border-warning/30 bg-warning-soft px-3 py-2 text-xs font-medium text-warning">
                    You have changed this answer. The feedback below is for the earlier one.
                </p>
            )}
            {item.feedback && (
                <Feedback feedback={item.feedback} rubric={rubric} sampleAnswer={item.sampleAnswer} />
            )}
        </li>
    )
}

const Session = () => {
    const { sessionId } = useParams()
    const [data, setData] = useState(null)
    const [error, setError] = useState("")
    const [index, setIndex] = useState(0)

    useSeo({
        title: "Practice session",
        description: "Practise interview answers.",
        canonicalPath: `/practice/${sessionId}`,
        robots: "noindex,nofollow",
    })

    const load = useCallback(
        () =>
            api.getSession(sessionId)
                .then((result) => {
                    setData(result)
                    setError("")
                })
                .catch((err) => setError(message(err))),
        [sessionId]
    )

    useEffect(() => {
        load()
    }, [load])

    if (data?.session._id !== sessionId) {
        return error ? (
            <ErrorState title="Could not load this session" text={error} onRetry={load}>
                <Link to="/practice" className={secondary}>All sessions</Link>
            </ErrorState>
        ) : (
            <PageSkeleton label="Loading session" />
        )
    }

    const { session, rubric } = data
    const count = session.questions.length
    const at = Math.min(index, count - 1)
    const assessed = session.questions.filter((q) => q.feedback).length

    return (
        <>
            <Link
                to="/practice"
                className="inline-flex min-h-6 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted transition-colors hover:text-link"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                All sessions
            </Link>
            <h1 className="mt-2 break-words font-display text-3xl leading-[1.08] text-fg sm:text-4xl">
                {session.role}
            </h1>

            <details open={assessed === 0} className={`group mt-5 ${panel}`}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-base font-semibold text-fg">
                    <span>How your answers are scored</span>
                    <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                    {rubric.criteria.map((c) => (
                        <li key={c.id} className="rounded-md border border-line bg-page p-3">
                            <p className="font-semibold text-fg">{c.label}</p>
                            <p className="mt-1 text-xs leading-relaxed text-muted">{c.description}</p>
                        </li>
                    ))}
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-muted">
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
                        className={`flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1 rounded-md border px-2.5 font-mono text-xs font-medium transition-colors ${
                            n === at
                                ? "border-primary bg-primary text-on-primary"
                                : item.feedback
                                    ? "border-primary/40 bg-accent-soft text-link"
                                    : "border-line-strong bg-card text-fg-soft hover:border-primary"
                        }`}
                    >
                        {n + 1}
                        {item.feedback && <Check className="h-3 w-3" aria-hidden="true" />}
                    </button>
                ))}
            </nav>
            <p className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                Question {at + 1} of {count} · {assessed} assessed
            </p>

            <ol className="mt-3">
                {session.questions.map((item, n) => (
                    <Question
                        key={item._id}
                        hidden={n !== at}
                        item={item}
                        number={n + 1}
                        rubric={rubric}
                        sessionId={session._id}
                        onAssessed={(updated) => setData({ session: updated, rubric })}
                    />
                ))}
            </ol>

            <div className="mt-4 flex justify-between gap-3">
                <button type="button" disabled={at === 0} onClick={() => setIndex(at - 1)} className={secondary}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                </button>
                <button type="button" disabled={at >= count - 1} onClick={() => setIndex(at + 1)} className={secondary}>
                    Next
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
            </div>
        </>
    )
}

export default Session

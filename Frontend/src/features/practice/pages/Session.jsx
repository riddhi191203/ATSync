import { useCallback, useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState, Loading } from "../../../ui/Status"
import * as api from "../services/practice.api"
import { field, message, panel, primary } from "../ui"

const MIN_ANSWER = 20
const MAX_ANSWER = 3000

const Feedback = ({ feedback, rubric, sampleAnswer }) => (
    <div className="mt-5 space-y-4 rounded-xl border border-slate-700 bg-[#020617] p-4 text-sm">
        <p className="text-lg font-bold">{feedback.score}%</p>
        <ul className="space-y-3">
            {feedback.criteria.map((item) => (
                <li key={item.id}>
                    <p className="font-semibold">
                        {rubric.criteria.find((c) => c.id === item.id)?.label ?? item.id}: {item.points} of {rubric.maxPoints}
                    </p>
                    <p className="text-slate-400">{item.reason}</p>
                    {item.quote && <p className="break-words text-xs text-slate-500">You wrote: “{item.quote}”</p>}
                </li>
            ))}
        </ul>
        {[ [ "What worked", feedback.strengths ], [ "What to improve", feedback.improvements ] ].map(([ title, items ]) => items.length > 0 && (
            <div key={title}>
                <p className="font-semibold">{title}</p>
                <ul className="list-disc pl-5 text-slate-400">{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
        ))}
        {sampleAnswer && (
            <details>
                <summary className="cursor-pointer text-sky-400">See the sample answer from your report</summary>
                <p className="mt-2 text-slate-400">{sampleAnswer}</p>
            </details>
        )}
    </div>
)

const Question = ({ item, number, rubric, sessionId, onAssessed }) => {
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
        <li className={panel}>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Question {number} · {item.kind}</p>
            <h2 className="mt-2 font-semibold">{item.question}</h2>
            {item.intention && <p className="mt-1 text-sm text-slate-500">What it tests: {item.intention}</p>}

            <form onSubmit={submit} className="mt-4">
                <textarea aria-label={`Your answer to question ${number}`} rows={6} value={answer} maxLength={MAX_ANSWER} onChange={(e) => setAnswer(e.target.value)} className={field} />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">{answer.length} / {MAX_ANSWER}</span>
                    <button type="submit" disabled={busy} className={primary}>
                        {busy ? "Assessing..." : item.feedback ? "Assess again" : "Get feedback"}
                    </button>
                </div>
            </form>

            <Alert message={error} className="mt-4" />
            {changed && <p className="mt-4 text-sm text-amber-300">You have changed this answer. The feedback below is for the earlier one.</p>}
            {item.feedback && <Feedback feedback={item.feedback} rubric={rubric} sampleAnswer={item.sampleAnswer} />}
        </li>
    )
}

const Session = () => {
    const { sessionId } = useParams()
    const [data, setData] = useState(null)
    const [error, setError] = useState("")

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
            ? <ErrorState title="Could not load this session" text={error} onRetry={load}><Link to="/practice" className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm text-slate-300">All sessions</Link></ErrorState>
            : <Loading title="Loading session..." />
    }

    const { session, rubric } = data

    return (
        <>
            <Link to="/practice" className="text-sm text-slate-400 hover:text-sky-300">← All sessions</Link>
            <h1 className="mt-3 break-words text-3xl font-black tracking-tight">{session.role}</h1>

            <details open className={`mt-6 ${panel}`}>
                <summary className="cursor-pointer text-lg font-semibold">How your answers are scored</summary>
                <ul className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                    {rubric.criteria.map((c) => (
                        <li key={c.id}>
                            <p className="font-semibold">{c.label}</p>
                            <p className="text-slate-400">{c.description}</p>
                        </li>
                    ))}
                </ul>
                <p className="mt-4 text-xs text-slate-500">
                    Each is rated: {rubric.scale.join(" · ")}. The score is the total out of {rubric.criteria.length * rubric.maxPoints}.
                    Your answer is sent to Google’s Gemini to be assessed, and its ratings can be wrong.
                </p>
            </details>

            <ol className="mt-6 space-y-6">
                {session.questions.map((item, index) => (
                    <Question key={item._id} item={item} number={index + 1} rubric={rubric} sessionId={session._id} onAssessed={(updated) => setData({ session: updated, rubric })} />
                ))}
            </ol>
        </>
    )
}

export default Session

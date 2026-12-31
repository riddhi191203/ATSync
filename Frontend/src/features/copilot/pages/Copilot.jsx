import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState, Loading } from "../../../ui/Status"
import * as api from "../services/copilot.api"

const MAX_MESSAGE = 1000
const STARTERS = [ "What should I work on this week?", "Which applications need a follow-up?", "What am I missing for the jobs I analysed?" ]
const panel = "rounded-2xl border border-slate-800 bg-[#0f172a] p-6"
const field = "w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
const primary = "cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-wait disabled:opacity-60"
const errorText = (error) => error.response?.data?.message || "Something went wrong. Please try again."

const Goal = ({ initial }) => {
    const [goal, setGoalValue] = useState(initial)
    const [status, setStatus] = useState("")

    const save = async (event) => {
        event.preventDefault()
        setStatus("Saving...")
        try {
            await api.setGoal(goal)
            setStatus("Saved.")
        } catch (err) {
            setStatus(errorText(err))
        }
    }

    return (
        <form onSubmit={save} className={panel}>
            <label className="block text-sm font-semibold">
                Your career goal
                <textarea rows={3} value={goal} maxLength={500} onChange={(e) => { setGoalValue(e.target.value); setStatus("") }} placeholder="Senior frontend developer within a year" className={`mt-2 font-normal ${field}`} />
            </label>
            <div className="mt-3 flex items-center gap-4">
                <button type="submit" className={primary}>Save goal</button>
                <span role="status" className="text-sm text-slate-400">{status}</span>
            </div>
        </form>
    )
}

const Message = ({ message }) => (
    <li className={message.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-sky-500/15 p-4" : "rounded-2xl border border-slate-700 bg-[#020617] p-4"}>
        <p className="sr-only">{message.role === "user" ? "You" : "Copilot"}</p>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.content}</p>
        {message.actions?.length > 0 && (
            <div className="mt-3 text-sm">
                <p className="font-semibold">Next steps</p>
                <ul className="list-disc break-words pl-5 text-slate-300">{message.actions.map((action) => <li key={action}>{action}</li>)}</ul>
            </div>
        )}
        {message.sources?.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="text-slate-500">Based on:</span>
                {message.sources.map((source) => (
                    <Link key={source.to + source.label} to={source.to} className="break-all text-sky-400 hover:text-sky-300">{source.label}</Link>
                ))}
            </p>
        )}
    </li>
)

const Copilot = () => {
    useSeo({ title: "Career Copilot", description: "Ask about your job search.", canonicalPath: "/copilot", robots: "noindex,nofollow" })

    const { conversationId } = useParams()
    const navigate = useNavigate()
    const [overview, setOverview] = useState(null)
    const [conversation, setConversation] = useState(null)
    const [error, setError] = useState("")
    const [draft, setDraft] = useState("")
    const [sending, setSending] = useState(false)

    const load = useCallback(
        () => api.getOverview()
            .then((result) => {
                setOverview(result)
                setError("")
            })
            .catch((err) => setError(errorText(err))),
        []
    )

    useEffect(() => {
        load()
    }, [load])

    useEffect(() => {
        if (!conversationId) return
        api.getConversation(conversationId)
            .then((result) => {
                setConversation(result.conversation)
                setError("")
            })
            .catch((err) => setError(errorText(err)))
    }, [conversationId])

    // Only ever show the conversation named in the address.
    const current = conversation?._id === conversationId ? conversation : null

    const send = async (text) => {
        if (!text.trim() || sending) return
        setSending(true)
        setError("")
        try {
            const result = await api.sendMessage(conversationId, text)
            setConversation(result.conversation)
            setDraft("")
            if (!conversationId) navigate(`/copilot/${result.conversation._id}`)
            await load()
        } catch (err) {
            // The message stays in the box, so it can be sent again.
            setDraft(text)
            setError(errorText(err))
        } finally {
            setSending(false)
        }
    }

    const remove = async (id) => {
        try {
            await api.deleteConversation(id)
            if (id === conversationId) navigate("/copilot")
            await load()
        } catch (err) {
            setError(errorText(err))
        }
    }

    if (!overview) {
        return error
            ? <ErrorState title="Could not load the Copilot" text={error} onRetry={load} />
            : <Loading title="Loading the Copilot..." />
    }

    return (
        <>
            <h1 className="text-3xl font-black tracking-tight">Career Copilot</h1>
            <p className="mt-2 max-w-2xl text-slate-400">Ask about your job search. It answers from your own records and can be wrong, so check what matters.</p>
            <p className="mt-2 max-w-2xl text-xs text-slate-500">
                Each question is sent to Google’s Gemini with your goal, latest saved resume, recent analyses, applications and their notes, skills and practice scores. Email addresses and phone numbers are removed first.
            </p>

            <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                <section aria-label="Chat" className={panel}>
                    {conversationId && !current && !error && <p role="status" className="text-sm text-slate-400">Loading conversation...</p>}
                    {current && <ol className="mb-6 space-y-4">{current.messages.map((m) => <Message key={m._id} message={m} />)}</ol>}

                    {!conversationId && (
                        <div className="mb-4 flex flex-wrap gap-2">
                            {STARTERS.map((starter) => (
                                <button key={starter} type="button" disabled={sending} onClick={() => send(starter)} className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 text-left text-sm text-slate-300 hover:border-sky-500 disabled:opacity-60">
                                    {starter}
                                </button>
                            ))}
                        </div>
                    )}

                    <Alert message={error} className="mb-4" />

                    <form onSubmit={(e) => { e.preventDefault(); send(draft) }}>
                        <textarea aria-label="Your message" rows={3} value={draft} maxLength={MAX_MESSAGE} onChange={(e) => setDraft(e.target.value)} placeholder="Ask a question" className={field} />
                        <div className="mt-3 flex items-center justify-between gap-3">
                            <span role="status" className="text-sm text-slate-400">{sending ? "Thinking..." : ""}</span>
                            <button type="submit" disabled={sending || !draft.trim()} className={primary}>Send</button>
                        </div>
                    </form>
                </section>

                <div className="space-y-6">
                    <Goal initial={overview.goal} />
                    <section aria-label="Conversations" className={panel}>
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-sm font-semibold">Conversations</h2>
                            {conversationId && <Link to="/copilot" className="text-sm text-sky-400 hover:text-sky-300">New</Link>}
                        </div>
                        {overview.conversations.length === 0 && <p className="mt-3 text-sm text-slate-500">None yet.</p>}
                        <ul className="mt-2 divide-y divide-slate-800">
                            {overview.conversations.map((item) => (
                                <li key={item._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                                    <Link to={`/copilot/${item._id}`} aria-current={item._id === conversationId ? "page" : undefined} className={`min-w-0 flex-1 break-words text-sm ${item._id === conversationId ? "font-semibold text-sky-400" : "text-slate-300 hover:text-white"}`}>
                                        {item.title}
                                    </Link>
                                    <ConfirmButton label="Delete" question="Delete this conversation?" onConfirm={() => remove(item._id)} />
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </>
    )
}

export default Copilot

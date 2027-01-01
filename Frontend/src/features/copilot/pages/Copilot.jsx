import { useCallback, useEffect, useRef, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState } from "../../../ui/Status"
import Markdown from "../../../ui/Markdown"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import { toast } from "../../../ui/toast"
import * as api from "../services/copilot.api"
import { field, panel, primary, secondary, textButton, textLink } from "../../../ui/styles"

const MAX_MESSAGE = 1000
const STARTERS = [ "What should I work on this week?", "Which applications need a follow-up?", "What am I missing for the jobs I analysed?" ]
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
                <span role="status" className="text-sm text-muted">{status}</span>
            </div>
        </form>
    )
}

const Message = ({ message }) => (
    <li className={message.role === "user" ? "ml-auto w-fit max-w-[85%] rounded-xl bg-primary/10 p-4" : "rounded-xl border border-line bg-page p-4"}>
        <p className="sr-only">{message.role === "user" ? "You" : "Copilot"}</p>
        {message.role === "user"
            ? <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.content}</p>
            : <Markdown>{message.content}</Markdown>}
        {message.actions?.length > 0 && (
            <div className="mt-3 text-sm">
                <p className="font-semibold">Next steps</p>
                <ul className="list-disc break-words pl-5 text-fg-soft">{message.actions.map((action) => <li key={action}>{action}</li>)}</ul>
            </div>
        )}
        {message.sources?.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="text-muted">Based on:</span>
                {message.sources.map((source) => (
                    <Link key={source.to + source.label} to={source.to} className="break-all text-link hover:text-link">{source.label}</Link>
                ))}
            </p>
        )}
        {message.role !== "user" && (
            <button type="button" onClick={() => navigator.clipboard.writeText(message.content).then(() => toast("Answer copied."), () => toast("Could not copy. Select the text instead."))} className={`mt-2 ${textButton}`}>
                Copy answer
            </button>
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
    const [unsent, setUnsent] = useState("")
    const end = useRef(null)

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

    // Keep the newest message in view.
    useEffect(() => {
        end.current?.scrollIntoView?.({ block: "nearest" })
    }, [current?.messages.length])

    const send = async (text) => {
        if (!text.trim() || sending) return
        setSending(true)
        setError("")
        setUnsent("")
        try {
            const result = await api.sendMessage(conversationId, text)
            setConversation(result.conversation)
            setDraft("")
            if (!conversationId) navigate(`/copilot/${result.conversation._id}`)
            await load()
        } catch (err) {
            // The message stays in the box, so it can be sent again.
            setDraft(text)
            setUnsent(text)
            setError(errorText(err))
        } finally {
            setSending(false)
        }
    }

    const remove = async (id) => {
        try {
            await api.deleteConversation(id)
            toast("Conversation deleted.")
            if (id === conversationId) navigate("/copilot")
            await load()
        } catch (err) {
            setError(errorText(err))
        }
    }

    if (!overview) {
        return error
            ? <ErrorState title="Could not load the Copilot" text={error} onRetry={load} />
            : <PageSkeleton label="Loading the Copilot" />
    }

    return (
        <>
            <PageHeader title="Career Copilot" description="Ask about your job search. It answers from your own records and can be wrong, so check what matters.">
                {conversationId && <Link to="/copilot" className={`shrink-0 ${secondary}`}>New conversation</Link>}
            </PageHeader>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
                <section aria-label="Chat" className={`flex min-h-[28rem] flex-col lg:order-2 lg:h-[calc(100vh-13rem)] ${panel}`}>
                    <div className="min-h-0 flex-1 overflow-y-auto">
                        {conversationId && !current && !error && <p role="status" className="text-sm text-muted">Loading conversation...</p>}
                        {current && <ol className="space-y-4">{current.messages.map((m) => <Message key={m._id} message={m} />)}</ol>}

                        {!conversationId && (
                            <div className="py-6">
                                <p className="font-semibold">What would you like to work on?</p>
                                <div className="mt-3 flex flex-col items-start gap-2">
                                    {STARTERS.map((starter) => (
                                        <button key={starter} type="button" disabled={sending} onClick={() => send(starter)} className="cursor-pointer rounded-lg border border-line-strong px-4 py-2 text-left text-sm text-fg-soft hover:border-primary disabled:opacity-60">
                                            {starter}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        <div ref={end} />
                    </div>

                    <Alert message={error} className="mt-3" />
                    {unsent && <button type="button" disabled={sending} onClick={() => send(unsent)} className={`mt-2 self-start ${textLink}`}>Try again</button>}

                    <form onSubmit={(e) => { e.preventDefault(); send(draft) }} className="mt-4 border-t border-line pt-4">
                        <textarea
                            aria-label="Your message"
                            rows={2}
                            value={draft}
                            maxLength={MAX_MESSAGE}
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                                    e.preventDefault()
                                    send(draft)
                                }
                            }}
                            placeholder="Ask a question"
                            className={`max-h-40 resize-none [field-sizing:content] ${field}`}
                        />
                        <div className="mt-2 flex items-center justify-between gap-3">
                            <span role="status" className="text-xs text-muted">{sending ? "Thinking..." : "Enter sends, Shift+Enter adds a line."}</span>
                            <button type="submit" disabled={sending || !draft.trim()} className={primary}>Send</button>
                        </div>
                    </form>
                </section>

                <div className="space-y-6 lg:order-1">
                    <section aria-label="Conversations" className={panel}>
                        <h2 className="text-sm font-semibold">Conversations</h2>
                        {overview.conversations.length === 0 && <p className="mt-3 text-sm text-muted">None yet.</p>}
                        <ul className="mt-2 max-h-64 divide-y divide-line overflow-y-auto">
                            {overview.conversations.map((item) => (
                                <li key={item._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                                    <Link to={`/copilot/${item._id}`} aria-current={item._id === conversationId ? "page" : undefined} className={`min-w-0 flex-1 break-words text-sm ${item._id === conversationId ? "font-semibold text-link" : "text-fg-soft hover:text-fg"}`}>
                                        {item.title}
                                    </Link>
                                    <ConfirmButton label="Delete" question="Delete this conversation?" onConfirm={() => remove(item._id)} />
                                </li>
                            ))}
                        </ul>
                    </section>
                    <Goal initial={overview.goal} />
                    <details className="rounded-xl border border-line bg-card p-4 text-xs text-muted">
                        <summary className="cursor-pointer text-sm font-semibold text-fg">What is sent to the AI</summary>
                        <p className="mt-2 leading-relaxed">
                            Each question is sent to Google’s Gemini with your goal, latest saved resume, recent analyses, applications and their notes, skills and practice scores. Email addresses and phone numbers are removed first.
                        </p>
                    </details>
                </div>
            </div>
        </>
    )
}

export default Copilot

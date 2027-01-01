import { useCallback, useEffect, useRef, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { ArrowUpRight, Copy, MessageSquarePlus, Send } from "lucide-react"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState } from "../../../ui/Status"
import Markdown from "../../../ui/Markdown"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import { toast } from "../../../ui/toast"
import * as api from "../services/copilot.api"
import { eyebrow, field, panel, primary, secondary, textButton, textLink } from "../../../ui/styles"

const MAX_MESSAGE = 1000
const STARTERS = [
    "What should I work on this week?",
    "Which applications need a follow-up?",
    "What am I missing for the jobs I analysed?",
]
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
            <label className="block">
                <span className={eyebrow}>North star</span>
                <span className="mt-1 block text-sm font-semibold text-fg">Your career goal</span>
                <textarea
                    rows={3}
                    value={goal}
                    maxLength={500}
                    onChange={(e) => { setGoalValue(e.target.value); setStatus("") }}
                    placeholder="Senior frontend developer within a year"
                    className={`mt-2 font-normal ${field}`}
                />
            </label>
            <div className="mt-3 flex items-center justify-between gap-3">
                <button type="submit" className={primary}>Save goal</button>
                <span role="status" className="font-mono text-[11px] text-link">{status}</span>
            </div>
        </form>
    )
}

const Message = ({ message }) => (
    <li
        className={
            message.role === "user"
                ? "ml-auto w-fit max-w-[85%] rounded-lg border border-primary/25 bg-accent-soft/75 px-4 py-3 text-fg"
                : "rounded-lg border border-line bg-page px-5 py-4 text-fg"
        }
    >
        <p className="sr-only">{message.role === "user" ? "You" : "Copilot"}</p>
        {message.role !== "user" && (
            <p className={`mb-2 ${eyebrow}`}>ATSync Copilot</p>
        )}
        {message.role === "user" ? (
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.content}</p>
        ) : (
            <Markdown>{message.content}</Markdown>
        )}
        {message.actions?.length > 0 && (
            <div className="mt-3.5 rounded-r-md border-l-2 border-primary bg-card py-2.5 pl-3.5 pr-3 text-sm">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-link">
                    Next steps
                </p>
                <ul className="mt-1 list-disc space-y-0.5 break-words pl-4 text-xs text-fg-soft">
                    {message.actions.map((action) => (
                        <li key={action}>{action}</li>
                    ))}
                </ul>
            </div>
        )}
        {message.sources?.length > 0 && (
            <p className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="text-muted">Based on:</span>
                {message.sources.map((source) => (
                    <Link
                        key={source.to + source.label}
                        to={source.to}
                        className="inline-flex items-center gap-0.5 break-all rounded border border-line bg-card px-2 py-0.5 text-link hover:border-primary"
                    >
                        {source.label}
                        <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </Link>
                ))}
            </p>
        )}
        {message.role !== "user" && (
            <button
                type="button"
                onClick={() =>
                    navigator.clipboard
                        .writeText(message.content)
                        .then(() => toast("Answer copied."), () => toast("Could not copy. Select the text instead."))
                }
                className={`mt-3 !text-xs ${textButton}`}
            >
                <Copy className="h-3 w-3" aria-hidden="true" />
                Copy answer
            </button>
        )}
    </li>
)

const Copilot = () => {
    useSeo({
        title: "Career Copilot",
        description: "Ask about your job search.",
        canonicalPath: "/copilot",
        robots: "noindex,nofollow",
    })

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
        () =>
            api.getOverview()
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

    const current = conversation?._id === conversationId ? conversation : null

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
            <PageHeader
                eyebrow="Research Desk"
                title="Career Copilot"
                description="Ask grounded questions across your saved resumes, analyses, applications, skills and practice scores."
            >
                {conversationId && (
                    <Link to="/copilot" className={secondary}>
                        <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                        New conversation
                    </Link>
                )}
            </PageHeader>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
                <section
                    aria-label="Chat"
                    className="flex min-h-[30rem] flex-col overflow-hidden rounded-lg border border-line bg-card lg:order-2 lg:h-[calc(100vh-13rem)]"
                >
                    <div className="studio-scroll min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
                        {conversationId && !current && !error && (
                            <p role="status" className="text-sm text-muted">Loading conversation...</p>
                        )}
                        {current && (
                            <ol className="space-y-4">
                                {current.messages.map((m) => (
                                    <Message key={m._id} message={m} />
                                ))}
                            </ol>
                        )}

                        {!conversationId && (
                            <div className="mx-auto flex h-full max-w-lg flex-col justify-center py-8">
                                <p className={eyebrow}>Ready to query your records</p>
                                <p className="mt-2 font-display text-3xl leading-tight text-fg">
                                    What would you like to work on?
                                </p>
                                <div className="mt-5 flex flex-col gap-2">
                                    {STARTERS.map((starter) => (
                                        <button
                                            key={starter}
                                            type="button"
                                            disabled={sending}
                                            onClick={() => send(starter)}
                                            className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-line-strong bg-page px-4 py-3 text-left text-sm font-medium text-fg-soft transition-colors hover:border-primary hover:bg-accent-soft/40 hover:text-fg disabled:opacity-60"
                                        >
                                            <span>{starter}</span>
                                            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        <div ref={end} />
                    </div>

                    <div className="border-t border-line bg-subtle/35 p-4">
                        <Alert message={error} className="mb-3" />
                        {unsent && (
                            <button type="button" disabled={sending} onClick={() => send(unsent)} className={`mb-2 ${textLink}`}>
                                Try again
                            </button>
                        )}
                        <form onSubmit={(e) => { e.preventDefault(); send(draft) }}>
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
                                placeholder="Ask a question about your job search…"
                                className={`max-h-40 resize-none [field-sizing:content] ${field}`}
                            />
                            <div className="mt-2.5 flex items-center justify-between gap-3">
                                <span role="status" className="font-mono text-[10px] text-muted">
                                    {sending ? "Thinking..." : "Enter sends · Shift+Enter newline"}
                                </span>
                                <button type="submit" disabled={sending || !draft.trim()} className={primary}>
                                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                    Send
                                </button>
                            </div>
                        </form>
                    </div>
                </section>

                <div className="space-y-5 lg:order-1">
                    <section aria-label="Conversations" className={panel}>
                        <p className={eyebrow}>History</p>
                        <h2 className="mt-0.5 font-display text-2xl text-fg">Conversations</h2>
                        {overview.conversations.length === 0 && (
                            <p className="mt-3 text-sm text-muted">None yet.</p>
                        )}
                        <ul className="studio-scroll mt-3 max-h-64 divide-y divide-line overflow-y-auto border-t border-line">
                            {overview.conversations.map((item) => (
                                <li key={item._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                                    <Link
                                        to={`/copilot/${item._id}`}
                                        aria-current={item._id === conversationId ? "page" : undefined}
                                        className={`min-h-6 min-w-0 flex-1 content-center break-words text-sm ${
                                            item._id === conversationId
                                                ? "font-semibold text-link"
                                                : "text-fg-soft hover:text-fg"
                                        }`}
                                    >
                                        {item.title}
                                    </Link>
                                    <ConfirmButton
                                        label="Delete"
                                        question="Delete this conversation?"
                                        onConfirm={() => remove(item._id)}
                                        className="!text-xs"
                                    />
                                </li>
                            ))}
                        </ul>
                    </section>

                    <Goal initial={overview.goal} />

                    <details className="rounded-lg border border-line bg-card p-4 text-xs text-muted">
                        <summary className="cursor-pointer font-semibold text-fg">
                            What is sent to the AI
                        </summary>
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

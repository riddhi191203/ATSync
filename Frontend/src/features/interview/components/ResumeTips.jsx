import { useState } from "react"
import { Alert } from "../../../ui/Status"
import { suggestImprovements } from "../services/interview.api"

const CopyButton = ({ text }) => {
    const [result, setResult] = useState("")

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text)
            setResult("Copied")
        } catch {
            setResult("Could not copy. Select the text instead.")
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={copy} className="cursor-pointer rounded-lg border border-line-strong px-3 py-1.5 text-xs font-semibold text-fg-soft hover:border-primary hover:text-fg">
                Copy suggestion
            </button>
            <span role="status" className="text-xs text-muted">{result}</span>
        </div>
    )
}

const Line = ({ label, text, className }) => (
    <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">{label}</p>
        <p className={`mt-1 break-words ${className}`}>{text}</p>
    </div>
)

/** Rewrites of the resume's own lines, and the job's requirements it does not show. */
const ResumeTips = ({ report }) => {
    const [suggestions, setSuggestions] = useState(report.suggestions)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")
    const missing = (report.requirements ?? []).filter((r) => !r.met)

    const generate = async () => {
        setBusy(true)
        setError("")
        try {
            setSuggestions((await suggestImprovements(report._id)).suggestions)
        } catch (err) {
            setError(err.response?.data?.message || "Could not get suggestions. Please try again.")
        } finally {
            setBusy(false)
        }
    }

    return (
        <>
            <h2 className="text-lg font-semibold">Resume tips</h2>

            {report.resume ? (
                <>
                    <p className="mt-2 text-sm text-muted">
                        Clearer versions of lines already in your resume. Check that each one is still true before you use it, and fill in anything in [brackets].
                        Your resume is sent to Google’s Gemini to write them.
                    </p>
                    <button type="button" onClick={generate} disabled={busy} className="mt-4 cursor-pointer rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60">
                        {busy ? "Writing suggestions..." : suggestions ? "Suggest again" : "Get suggestions"}
                    </button>
                </>
            ) : (
                <p className="mt-2 text-sm text-muted">This report was made without a resume, so there are no lines to improve.</p>
            )}

            <Alert message={error} className="mt-4" />

            {suggestions && suggestions.items.length === 0 && (
                <p className="mt-6 text-sm text-muted">No safe rewrite was found: every suggestion added something your resume does not say, so none are shown.</p>
            )}

            <ul className="mt-6 space-y-4">
                {suggestions?.items.map((item) => (
                    <li key={item.current} className="space-y-3 rounded-xl border border-line-strong bg-page p-4 text-sm">
                        {item.section && <p className="font-semibold text-link">{item.section}</p>}
                        <Line label="Current" text={item.current} className="text-muted" />
                        <Line label="Suggested" text={item.suggested} className="text-fg" />
                        <Line label="Why" text={item.reason} className="text-muted" />
                        <CopyButton text={item.suggested} />
                    </li>
                ))}
            </ul>

            {missing.length > 0 && (
                <section aria-label="Not shown in your resume" className="mt-8">
                    <h3 className="font-semibold text-fg">Asked for, but not shown in your resume</h3>
                    <p className="mt-1 text-sm text-muted">If you have one of these, add where you used it. If you do not, leave it out.</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                        {missing.map((r) => (
                            <li key={r.name} className="break-words rounded-lg border border-line-strong bg-subtle px-3 py-2 text-xs text-fg-soft">
                                {r.name}{r.importance === "required" ? " (required)" : ""}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    )
}

export default ResumeTips

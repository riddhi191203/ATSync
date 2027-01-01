import { useState } from "react"
import { Check, Copy, Sparkles } from "lucide-react"
import { Alert } from "../../../ui/Status"
import { eyebrow, primary } from "../../../ui/styles"
import { suggestImprovements } from "../services/interview.api"

const CopyButton = ({ text }) => {
    const [result, setResult] = useState("")

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text)
            setResult("Copied")
            window.setTimeout(() => setResult(""), 2500)
        } catch {
            setResult("Could not copy. Select the text instead.")
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-2.5">
            <button
                type="button"
                onClick={copy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-card px-3 py-1.5 text-xs font-medium text-fg-soft transition-colors hover:border-primary hover:text-fg"
            >
                {result === "Copied" ? (
                    <Check className="h-3.5 w-3.5 text-link" aria-hidden="true" />
                ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Copy suggestion
            </button>
            <span role="status" className="font-mono text-[11px] text-link">{result}</span>
        </div>
    )
}

/** Rewrites of the resume's own lines as side-by-side editorial diffs, plus missing requirements. */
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
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className={eyebrow}>Editorial rewrites</p>
                    <h2 className="mt-0.5 font-display text-2xl text-fg">Resume tips</h2>
                </div>
                {report.resume && (
                    <button type="button" onClick={generate} disabled={busy} className={primary}>
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        {busy ? "Writing suggestions..." : suggestions ? "Suggest again" : "Get suggestions"}
                    </button>
                )}
            </div>

            {report.resume ? (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                    Clearer versions of lines already in your resume. Check that each one stays truthful before you use it, and fill in anything in [brackets]. Your resume is sent to Google’s Gemini to write them.
                </p>
            ) : (
                <p className="mt-2 text-sm text-muted">
                    This report was made without a resume, so there are no lines to improve.
                </p>
            )}

            <Alert message={error} className="mt-4" />

            {suggestions && suggestions.items.length === 0 && (
                <p className="mt-6 rounded-md border border-line bg-page p-4 text-sm text-muted">
                    No safe rewrite was found: every suggestion added something your resume does not say, so none are shown.
                </p>
            )}

            <ul className="mt-6 space-y-4">
                {suggestions?.items.map((item) => (
                    <li key={item.current} className="overflow-hidden rounded-lg border border-line bg-page">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-subtle/50 px-4 py-2.5">
                            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-link">
                                {item.section || "Resume line"}
                            </span>
                            <CopyButton text={item.suggested} />
                        </div>
                        <div className="grid divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
                            <div className="p-4">
                                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">Current</p>
                                <p className="mt-1.5 break-words text-sm leading-relaxed text-muted line-through decoration-line-strong">
                                    {item.current}
                                </p>
                            </div>
                            <div className="bg-accent-soft/25 p-4">
                                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-link">Suggested</p>
                                <p className="mt-1.5 break-words text-sm font-medium leading-relaxed text-fg">
                                    {item.suggested}
                                </p>
                            </div>
                        </div>
                        <div className="border-t border-line px-4 py-2.5 text-xs text-fg-soft">
                            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">Why · </span>
                            {item.reason}
                        </div>
                    </li>
                ))}
            </ul>

            {missing.length > 0 && (
                <section aria-label="Not shown in your resume" className="mt-8 border-t border-line pt-6">
                    <p className={eyebrow}>Missing signals</p>
                    <h3 className="mt-0.5 font-display text-xl text-fg">Asked for, but not shown in your resume</h3>
                    <p className="mt-1 text-sm text-muted">
                        If you have experience with one of these, cite where you used it. If not, leave it out.
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                        {missing.map((r) => (
                            <li
                                key={r.name}
                                className="flex items-center gap-2 break-words rounded-md border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-medium text-danger"
                            >
                                <span aria-hidden="true" className="hatched h-2 w-2 rounded-[1px]" />
                                {r.name}
                                {r.importance === "required" ? " (required)" : ""}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    )
}

export default ResumeTips

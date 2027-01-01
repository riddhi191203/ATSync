import { eyebrow } from "../../../ui/styles"

const Requirement = ({ item }) => (
    <li className="grid gap-3 py-4 sm:grid-cols-[1rem_minmax(0,1fr)_auto] sm:items-start">
        <span
            aria-hidden="true"
            className={`mt-1.5 h-3 w-3 shrink-0 rounded-[2px] ${item.met ? "bg-primary" : "hatched"}`}
        />
        <div className="min-w-0">
            <p className="text-sm font-semibold text-fg">
                {item.name}
            </p>
            {item.met ? (
                <p className="mt-1.5 break-words text-sm leading-relaxed text-fg-soft">
                    <span className="sr-only">Shown in your resume: </span>
                    <span className="marked">&ldquo;{item.evidence}&rdquo;</span>
                </p>
            ) : (
                <p className="mt-1 text-sm text-danger">Not found in your resume</p>
            )}
        </div>
        <span className="w-fit shrink-0 rounded-[3px] border border-line bg-subtle/60 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
            {item.importance}
        </span>
    </li>
)

/** How the score was worked out then every verified requirement. */
const ScoreBreakdown = ({ report }) => {
    if (!report.scoreMethod) {
        return (
            <section>
                <p className={eyebrow}>Method</p>
                <h2 className="mt-1 font-display text-2xl text-fg">About this score</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                    This is an earlier AI estimate with no published method. Analyse the job again to get a checkable proof score.
                </p>
            </section>
        )
    }

    return (
        <section>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                    <p className={eyebrow}>Methodology</p>
                    <h2 className="mt-0.5 font-display text-2xl text-fg">How this score is calculated</h2>
                </div>
                <span className="font-mono text-[11px] text-muted">Deterministic rubric</span>
            </div>

            <ul className="mt-5 divide-y divide-line border-y border-line">
                {report.scoreBreakdown.map((part) => (
                    <li key={part.id} className="py-3.5">
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                            <span className="font-medium text-fg">{part.label}</span>
                            <span className="whitespace-nowrap font-mono text-xs text-fg-soft">
                                {part.earned} of {part.max}
                            </span>
                        </div>
                        <div className="mt-2 h-1.5 rounded-[2px] bg-subtle">
                            <div
                                className="h-1.5 rounded-[2px] bg-primary transition-all duration-300"
                                style={{ width: `${(part.earned / part.max) * 100}%` }}
                            />
                        </div>
                        <p className="mt-1.5 text-xs text-muted">{part.detail}</p>
                    </li>
                ))}
            </ul>

            <p className="mt-4 text-xs leading-relaxed text-muted">
                A requirement counts only when the quoted words appear in your resume or summary. The AI picks the
                requirements and quotes, so it can miss some. This is not any employer&apos;s ATS score.
            </p>

            <div className="mt-9">
                <p className={eyebrow}>Evidence ledger</p>
                <h2 className="mt-0.5 font-display text-2xl text-fg">
                    Requirements ({report.requirements.length})
                </h2>
                <ul className="mt-3 divide-y divide-line border-y border-line">
                    {report.requirements.map((item) => (
                        <Requirement key={item.name} item={item} />
                    ))}
                </ul>
            </div>
        </section>
    )
}

export default ScoreBreakdown

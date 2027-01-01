// The swatch matches the coverage strip above: filled if shown, red stripes if not.
const Requirement = ({ item }) => (
    <li className="flex gap-3 py-3">
        <span aria-hidden className={`mt-1 h-3 w-3 shrink-0 rounded-[2px] ${item.met ? "bg-primary" : "hatched"}`} />
        <div className="min-w-0">
            <p className="text-sm font-medium">
                {item.name}
                <span className="ml-2 text-xs font-normal text-muted">{item.importance}</span>
            </p>
            {item.met ? (
                <p className="mt-1 break-words text-sm leading-relaxed">
                    <span className="sr-only">Shown in your resume: </span>
                    <span className="marked">&ldquo;{item.evidence}&rdquo;</span>
                </p>
            ) : (
                <p className="mt-1 text-sm text-danger">Not found in your resume</p>
            )}
        </div>
    </li>
)

/** How the score was worked out, then every requirement behind it. */
const ScoreBreakdown = ({ report }) => {
    if (!report.scoreMethod) {
        return (
            <section>
                <h2 className="text-lg font-semibold">About this score</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                    This is an earlier AI estimate with no published method. Analyse the job again to get a score you can check.
                </p>
            </section>
        )
    }

    return (
        <section>
            <h2 className="text-lg font-semibold">How this score is calculated</h2>

            <ul className="mt-4 space-y-3">
                {report.scoreBreakdown.map((part) => (
                    <li key={part.id}>
                        <div className="flex justify-between gap-3 text-sm text-fg-soft">
                            <span>{part.label}</span>
                            <span className="whitespace-nowrap">{part.earned} of {part.max}</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-subtle">
                            <div className="h-1.5 rounded-full bg-primary" style={{ width: `${(part.earned / part.max) * 100}%` }} />
                        </div>
                        <p className="mt-1 text-xs text-muted">{part.detail}</p>
                    </li>
                ))}
            </ul>

            <p className="mt-4 text-xs leading-relaxed text-muted">
                A requirement counts only when the quoted words are in your resume or summary. The AI picks the
                requirements and quotes, so it can miss some. This is not any employer&apos;s ATS score.
            </p>

            <h2 className="mt-8 text-lg font-semibold">Requirements ({report.requirements.length})</h2>
            <ul className="mt-2 divide-y divide-line">
                {report.requirements.map((item) => <Requirement key={item.name} item={item} />)}
            </ul>
        </section>
    )
}

export default ScoreBreakdown

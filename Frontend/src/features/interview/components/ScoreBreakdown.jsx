const Requirement = ({ item }) => (
    <li className="flex gap-3">
        <span aria-hidden className={`material-symbols-outlined text-[18px] ${item.met ? "text-success" : "text-danger"}`}>
            {item.met ? "check_circle" : "cancel"}
        </span>
        <div className="min-w-0">
            <p className="text-sm text-fg-soft">
                {item.name}
                <span className="ml-2 text-xs text-muted">{item.importance}</span>
                <span className="sr-only">{item.met ? ", shown" : ", not found"}</span>
            </p>
            {item.met && <p className="mt-0.5 break-words text-xs italic text-muted">&ldquo;{item.evidence}&rdquo;</p>}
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
            <ul className="mt-4 space-y-3">
                {report.requirements.map((item) => <Requirement key={item.name} item={item} />)}
            </ul>
        </section>
    )
}

export default ScoreBreakdown

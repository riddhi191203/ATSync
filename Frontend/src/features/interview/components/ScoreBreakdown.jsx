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

const ScoreBreakdown = ({ report }) => {
    if (!report.scoreMethod) {
        return (
            <section className="rounded-2xl border border-line bg-card p-6">
                <h3 className="text-lg font-bold text-fg">About this score</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                    This is an earlier AI estimate with no published method. Analyse the job again to get a score you can check.
                </p>
            </section>
        )
    }

    return (
        <section className="rounded-2xl border border-line bg-card p-6">
            <h3 className="text-lg font-bold text-fg">How this score is calculated</h3>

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

            <details className="mt-5">
                <summary className="cursor-pointer text-sm font-semibold text-link">
                    Check all {report.requirements.length} requirements
                </summary>
                <ul className="mt-4 space-y-3">
                    {report.requirements.map((item) => <Requirement key={item.name} item={item} />)}
                </ul>
            </details>

            <p className="mt-5 text-xs leading-relaxed text-muted">
                A requirement counts only when the quoted words are in your resume or summary. The AI picks the
                requirements and quotes, so it can miss some. This is not any employer&apos;s ATS score.
            </p>
        </section>
    )
}

export default ScoreBreakdown

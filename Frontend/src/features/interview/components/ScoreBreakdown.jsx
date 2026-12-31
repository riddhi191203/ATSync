const Requirement = ({ item }) => (
    <li className="flex gap-3">
        <span aria-hidden className={`material-symbols-outlined text-[18px] ${item.met ? "text-emerald-400" : "text-rose-400"}`}>
            {item.met ? "check_circle" : "cancel"}
        </span>
        <div className="min-w-0">
            <p className="text-sm text-slate-200">
                {item.name}
                <span className="ml-2 text-xs text-slate-500">{item.importance}</span>
                <span className="sr-only">{item.met ? ", shown" : ", not found"}</span>
            </p>
            {item.met && <p className="mt-0.5 break-words text-xs italic text-slate-500">&ldquo;{item.evidence}&rdquo;</p>}
        </div>
    </li>
)

const ScoreBreakdown = ({ report }) => {
    if (!report.scoreMethod) {
        return (
            <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6">
                <h3 className="text-lg font-bold text-white">About this score</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    This is an earlier AI estimate with no published method. Analyse the job again to get a score you can check.
                </p>
            </section>
        )
    }

    return (
        <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6">
            <h3 className="text-lg font-bold text-white">How this score is calculated</h3>

            <ul className="mt-4 space-y-3">
                {report.scoreBreakdown.map((part) => (
                    <li key={part.id}>
                        <div className="flex justify-between gap-3 text-sm text-slate-200">
                            <span>{part.label}</span>
                            <span className="whitespace-nowrap">{part.earned} of {part.max}</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-slate-800">
                            <div className="h-1.5 rounded-full bg-sky-400" style={{ width: `${(part.earned / part.max) * 100}%` }} />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">{part.detail}</p>
                    </li>
                ))}
            </ul>

            <details className="mt-5">
                <summary className="cursor-pointer text-sm font-semibold text-sky-400">
                    Check all {report.requirements.length} requirements
                </summary>
                <ul className="mt-4 space-y-3">
                    {report.requirements.map((item) => <Requirement key={item.name} item={item} />)}
                </ul>
            </details>

            <p className="mt-5 text-xs leading-relaxed text-slate-500">
                A requirement counts only when the quoted words are in your resume or summary. The AI picks the
                requirements and quotes, so it can miss some. This is not any employer&apos;s ATS score.
            </p>
        </section>
    )
}

export default ScoreBreakdown

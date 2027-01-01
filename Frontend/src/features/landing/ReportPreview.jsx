const parts = [
    { label: "Required by the job", earned: 49, max: 65 },
    { label: "Preferred by the job", earned: 10, max: 20 },
    { label: "Resume basics", earned: 15, max: 15 },
]
const gaps = [ [ "Docker", "high" ], [ "CI/CD", "medium" ] ]

/** A demonstration of the report page, with invented figures. */
const ReportPreview = () => (
    <figure aria-label="Sample report with made-up figures" className="rounded-xl border border-line bg-card p-5 text-left text-fg shadow-xl">
        <div className="flex items-baseline justify-between gap-3">
            <p className="font-semibold">Full Stack Developer</p>
            <p className="text-xs text-muted">Sample report</p>
        </div>
        <p className="mt-4 text-4xl font-semibold tracking-tight">74%</p>
        <p className="text-sm font-semibold text-warning">Good potential, with gaps to close</p>
        <ul className="mt-4 space-y-3">
            {parts.map((part) => (
                <li key={part.label}>
                    <p className="flex justify-between gap-3 text-xs text-fg-soft"><span>{part.label}</span><span>{part.earned} of {part.max}</span></p>
                    <div aria-hidden className="mt-1 h-1.5 rounded-full bg-subtle">
                        <div className="h-1.5 rounded-full bg-primary" style={{ width: `${(part.earned / part.max) * 100}%` }} />
                    </div>
                </li>
            ))}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-2 text-xs">
            {gaps.map(([ name, severity ]) => (
                <li key={name} className="rounded-lg border border-line-strong bg-page px-2.5 py-1">{name} <span className="text-muted">· {severity}</span></li>
            ))}
        </ul>
    </figure>
)

export default ReportPreview

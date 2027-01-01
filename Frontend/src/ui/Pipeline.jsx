import { STAGES } from "../features/applications/stages"

const COLORS = {
    saved: "bg-line-strong",
    applied: "bg-fg-soft/70",
    interview: "bg-warning",
    offer: "bg-primary",
    rejected: "bg-danger/75",
    withdrawn: "bg-muted/50",
}

/** Applications by stage as one proportional bar with crisp mono counters. */
const Pipeline = ({ applications, selected, onSelect }) => {
    const stages = STAGES.map((stage) => ({
        ...stage,
        count: applications.filter((a) => a.stage === stage.id).length,
    }))
    const total = applications.length

    return (
        <div className="w-full">
            <div
                aria-hidden="true"
                className="flex h-2.5 gap-[2px] overflow-hidden rounded-[3px] bg-subtle p-[2px]"
            >
                {total > 0 &&
                    stages
                        .filter((s) => s.count)
                        .map((s) => (
                            <span
                                key={s.id}
                                className={`h-full rounded-[2px] transition-all duration-300 ${COLORS[s.id]}`}
                                style={{ flexGrow: s.count }}
                            />
                        ))}
            </div>
            <ul aria-label="Applications by stage" className="mt-2.5 flex flex-wrap gap-1.5">
                {stages.map((s) => {
                    const active = selected === s.id
                    const label = (
                        <>
                            <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-[1px] ${COLORS[s.id]}`} />
                            <span className={active ? "font-medium text-fg" : "text-fg-soft"}>{s.label}</span>
                            <span className={`font-mono text-[11px] font-medium ${active ? "text-fg" : "text-muted"}`}>
                                {s.count}
                            </span>
                        </>
                    )
                    return (
                        <li key={s.id}>
                            {onSelect ? (
                                <button
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => onSelect(active ? "all" : s.id)}
                                    className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors ${
                                        active
                                            ? "border-line-strong bg-card font-medium text-fg"
                                            : "border-transparent hover:border-line hover:bg-card/70"
                                    }`}
                                >
                                    {label}
                                </button>
                            ) : (
                                <span className="inline-flex min-h-6 items-center gap-1.5 pr-3 text-xs">{label}</span>
                            )}
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

export default Pipeline

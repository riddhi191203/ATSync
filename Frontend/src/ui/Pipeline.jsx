import { STAGES } from "../features/applications/stages"

const COLORS = {
    saved: "bg-line-strong",
    applied: "bg-primary/55",
    interview: "bg-primary",
    offer: "bg-success",
    rejected: "bg-danger/60",
    withdrawn: "bg-muted/60"
}

/** Applications by stage as one proportional bar. With `onSelect`, each stage also filters. */
const Pipeline = ({ applications, selected, onSelect }) => {
    const stages = STAGES.map((stage) => ({ ...stage, count: applications.filter((a) => a.stage === stage.id).length }))

    return (
        <div>
            <div aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-[3px] bg-subtle">
                {stages.filter((s) => s.count).map((s) => <span key={s.id} className={COLORS[s.id]} style={{ flexGrow: s.count }} />)}
            </div>
            <ul aria-label="Applications by stage" className="mt-2 flex flex-wrap gap-x-1 gap-y-1">
                {stages.map((s) => {
                    const label = (
                        <>
                            <span aria-hidden className={`h-2 w-2 shrink-0 rounded-[2px] ${COLORS[s.id]}`} />
                            <span className="text-fg-soft">{s.label}</span>
                            <span className="font-semibold">{s.count}</span>
                        </>
                    )
                    return (
                        <li key={s.id}>
                            {onSelect ? (
                                <button type="button" aria-pressed={selected === s.id} onClick={() => onSelect(selected === s.id ? "all" : s.id)} className={`flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm ${selected === s.id ? "bg-subtle" : "hover:bg-subtle"}`}>
                                    {label}
                                </button>
                            ) : (
                                <span className="flex min-h-6 items-center gap-1.5 pr-2 text-xs">{label}</span>
                            )}
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

export default Pipeline

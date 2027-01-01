import Coverage from "../../../ui/Coverage"
import { panel } from "../../../ui/styles"
import { bySeverity } from "../gaps"

const SEVERITY_STYLE = {
    high: "bg-danger/10 text-danger border-danger/30",
    medium: "bg-warning/10 text-warning border-warning/30",
    low: "bg-primary/10 text-link border-primary/30",
}
const TOP_GAPS = 3

export const GapList = ({ gaps }) => (
    <ul className="flex flex-wrap gap-2">
        {gaps.map((gap) => (
            <li key={gap.skill} className="flex max-w-full items-center gap-2 rounded-lg border border-line-strong bg-page px-3 py-1.5 text-sm">
                <span className="min-w-0 break-words">{gap.skill}</span>
                <span className={`shrink-0 rounded-full border px-2 text-xs ${SEVERITY_STYLE[gap.severity] || SEVERITY_STYLE.low}`}>{gap.severity}</span>
            </li>
        ))}
    </ul>
)

const verdict = (score) => {
    if (score >= 80) return { text: "Strong match for this role", color: "text-success", bar: "bg-success" }
    if (score >= 60) return { text: "Good potential, with gaps to close", color: "text-warning", bar: "bg-warning" }
    return { text: "More preparation needed", color: "text-danger", bar: "bg-danger" }
}

/** The one place the score is shown: the number, what it means and the biggest gaps. */
const ScoreSummary = ({ report, onShowGaps, onShowRoadmap }) => {
    const score = Number(report.matchScore) || 0
    const { text, color, bar } = verdict(score)
    const gaps = bySeverity(report.skillGaps)
    const more = gaps.length - TOP_GAPS
    const days = report.preparationPlan?.length || 0

    return (
        <section aria-labelledby="score-heading" className={`mb-6 grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] ${panel}`}>
            <div>
                <h2 id="score-heading" className="text-sm font-semibold text-muted">Match score</h2>
                <p className="mt-1 font-display text-6xl font-semibold tracking-tight">{score}%</p>
                <p className={`mt-1 text-sm font-semibold ${color}`}>{text}</p>
                {report.requirements?.length ? (
                    <Coverage requirements={report.requirements} className="mt-4 h-4" />
                ) : (
                    <div aria-hidden className="mt-3 h-2 rounded-full bg-subtle">
                        <div className={`h-2 rounded-full ${bar}`} style={{ width: `${Math.min(score, 100)}%` }} />
                    </div>
                )}
                {!report.scoreMethod && <p className="mt-1 text-xs text-muted">An earlier estimate with no published method.</p>}
            </div>

            <div className="min-w-0">
                <h2 className="text-sm font-semibold text-muted">{gaps.length ? "Biggest gaps" : "Skill gaps"}</h2>
                <div className="mt-2">
                    {gaps.length ? (
                        <GapList gaps={gaps.slice(0, TOP_GAPS)} />
                    ) : (
                        <p className="text-sm text-fg-soft">No major gaps found for this role. Spend your time practising the questions.</p>
                    )}
                </div>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-link">
                    {more > 0 && (
                        <button type="button" onClick={onShowGaps} className="min-h-6 cursor-pointer hover:underline">
                            See all {gaps.length} gaps
                        </button>
                    )}
                    {days > 0 && (
                        <button type="button" onClick={onShowRoadmap} className="min-h-6 cursor-pointer hover:underline">
                            Open your {days}-day roadmap
                        </button>
                    )}
                </div>
            </div>
        </section>
    )
}

export default ScoreSummary

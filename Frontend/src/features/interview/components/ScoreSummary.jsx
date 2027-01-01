import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts"
import Coverage from "../../../ui/Coverage"
import { eyebrow, panel } from "../../../ui/styles"
import { bySeverity } from "../gaps"

const SEVERITY_STYLE = {
    high: "bg-danger-soft text-danger border-danger/30",
    medium: "bg-warning-soft text-warning border-warning/30",
    low: "bg-accent-soft text-link border-primary/25",
}
const TOP_GAPS = 4

export const GapList = ({ gaps }) => (
    <ul className="flex flex-wrap gap-2">
        {gaps.map((gap) => (
            <li
                key={gap.skill}
                className="flex max-w-full items-center gap-2 rounded-md border border-line bg-page px-3 py-1.5 text-sm"
            >
                <span className="min-w-0 break-words font-medium text-fg">{gap.skill}</span>
                <span
                    className={`shrink-0 rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] ${
                        SEVERITY_STYLE[gap.severity] || SEVERITY_STYLE.low
                    }`}
                >
                    {gap.severity}
                </span>
            </li>
        ))}
    </ul>
)

const verdict = (score) => {
    if (score >= 80) {
        return { text: "Strong match for this role", color: "text-link", ring: "var(--primary)", bar: "bg-primary" }
    }
    if (score >= 60) {
        return { text: "Good potential, with gaps to close", color: "text-warning", ring: "var(--warning)", bar: "bg-warning" }
    }
    return { text: "More preparation needed", color: "text-danger", ring: "var(--danger)", bar: "bg-danger" }
}

/** Single executive proof summary: serif numeral + donut ring + coverage strip + top gaps. */
const ScoreSummary = ({ report, onShowGaps, onShowRoadmap }) => {
    const score = Math.max(0, Math.min(100, Number(report.matchScore) || 0))
    const { text, color, ring, bar } = verdict(score)
    const gaps = bySeverity(report.skillGaps)
    const more = gaps.length - TOP_GAPS
    const days = report.preparationPlan?.length || 0
    const chartData = [
        { name: "Score", value: score },
        { name: "Gap", value: 100 - score },
    ]

    return (
        <section
            aria-labelledby="score-heading"
            className={`mb-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:divide-x md:divide-line ${panel}`}
        >
            <div className="flex items-center gap-6">
                <div className="relative h-28 w-28 shrink-0" aria-hidden="true">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                dataKey="value"
                                innerRadius={40}
                                outerRadius={52}
                                startAngle={90}
                                endAngle={-270}
                                stroke="none"
                                cornerRadius={2}
                                isAnimationActive
                            >
                                <Cell fill={ring} />
                                <Cell fill="var(--subtle)" />
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-4xl leading-none text-fg">{score}%</span>
                    </div>
                </div>

                <div className="min-w-0 flex-1">
                    <h2 id="score-heading" className={eyebrow}>Match score</h2>
                    <p className={`mt-1.5 text-sm font-semibold ${color}`}>{text}</p>
                    {report.requirements?.length ? (
                        <div className="mt-3.5">
                            <Coverage requirements={report.requirements} className="h-2.5" showLegend />
                        </div>
                    ) : (
                        <div aria-hidden="true" className="mt-3.5 h-2 rounded-[2px] bg-subtle">
                            <div
                                className={`h-2 rounded-[2px] ${bar}`}
                                style={{ width: `${Math.min(score, 100)}%` }}
                            />
                        </div>
                    )}
                    {!report.scoreMethod && (
                        <p className="mt-2 font-mono text-[10px] text-muted">
                            Earlier estimate without published method
                        </p>
                    )}
                </div>
            </div>

            <div className="min-w-0 md:pl-6">
                <div className="flex items-baseline justify-between gap-2">
                    <h2 className={eyebrow}>{gaps.length ? "Biggest gaps" : "Skill gaps"}</h2>
                    {gaps.length > 0 && (
                        <span className="font-mono text-[10px] text-muted">{gaps.length} total</span>
                    )}
                </div>
                <div className="mt-3">
                    {gaps.length ? (
                        <GapList gaps={gaps.slice(0, TOP_GAPS)} />
                    ) : (
                        <p className="text-sm text-fg-soft">
                            No major gaps flagged for this role. Spend your focus practising the interview questions.
                        </p>
                    )}
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-3.5 text-xs font-medium text-link">
                    {more > 0 && (
                        <button type="button" onClick={onShowGaps} className="min-h-6 cursor-pointer hover:underline">
                            See all {gaps.length} gaps →
                        </button>
                    )}
                    {days > 0 && (
                        <button type="button" onClick={onShowRoadmap} className="min-h-6 cursor-pointer hover:underline">
                            Open your {days}-day roadmap →
                        </button>
                    )}
                </div>
            </div>
        </section>
    )
}

export default ScoreSummary

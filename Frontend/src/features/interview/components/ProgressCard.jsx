import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { eyebrow, panel } from "../../../ui/styles"
import { nextMilestone } from "../../dashboard/nextMilestone"

const HISTORY = 8

const ProgressCard = ({ reports: all = [] }) => {
    const checked = all.filter((report) => report.scoreMethod)
    const reports = checked.length ? checked : all
    const scores = reports.map((report) => Number(report.matchScore) || 0)
    const total = scores.length
    const average = total ? Math.round(scores.reduce((sum, score) => sum + score, 0) / total) : 0
    const best = total ? Math.max(...scores) : 0
    const change = total > 1 ? scores[0] - scores[1] : null
    const history = reports
        .slice(0, HISTORY)
        .reverse()
        .map((r, i) => ({
            label: `#${i + 1}`,
            title: r.title || "Untitled",
            score: Number(r.matchScore) || 0,
        }))
    const plan = nextMilestone(all)?.report
    const done = plan?.completedDays?.length ?? 0
    const planTotal = plan?.preparationPlan?.length ?? 0

    return (
        <section aria-labelledby="progress-heading" className={panel}>
            <p className={eyebrow}>Signal tracker</p>
            <h2 id="progress-heading" className="mt-0.5 font-display text-2xl leading-none text-fg">
                Your progress
            </h2>

            {total === 0 ? (
                <p className="mt-4 text-sm text-muted">
                    Run your first analysis and your match scores will plot here.
                </p>
            ) : (
                <>
                    <div className="mt-5 grid grid-cols-2 divide-x divide-line border-y border-line py-4">
                        <div className="pr-4">
                            <p className="font-display text-4xl leading-none text-fg">{average}%</p>
                            <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                                Average match
                            </p>
                        </div>
                        <div className="pl-4">
                            <p className="font-display text-4xl leading-none text-link">{best}%</p>
                            <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                                Best match
                            </p>
                        </div>
                    </div>

                    <p className="mt-3 text-xs text-muted">
                        {checked.length === 0
                            ? `From ${total} earlier ${total === 1 ? "estimate" : "estimates"} with no published method.`
                            : checked.length < all.length
                                ? `From ${checked.length} of ${all.length} reports. Earlier estimates omitted.`
                                : `Across all ${total} ${total === 1 ? "report" : "reports"}.`}
                    </p>

                    {history.length > 1 && (
                        <div aria-label="Recent scores, oldest first" className="mt-5 h-32 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={history} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
                                    <XAxis
                                        dataKey="label"
                                        tick={{ fontSize: 10, fill: "var(--muted)", fontFamily: "var(--font-mono)" }}
                                        axisLine={{ stroke: "var(--line)" }}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        domain={[0, 100]}
                                        tick={{ fontSize: 10, fill: "var(--muted)", fontFamily: "var(--font-mono)" }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        cursor={{ fill: "var(--subtle)" }}
                                        contentStyle={{
                                            backgroundColor: "var(--elevated)",
                                            borderColor: "var(--line-strong)",
                                            borderRadius: 6,
                                            fontSize: 12,
                                            color: "var(--fg)",
                                        }}
                                        formatter={(val) => [`${val}%`, "Match"]}
                                        labelFormatter={(_, payload) => payload?.[0]?.payload?.title || ""}
                                    />
                                    <Bar dataKey="score" radius={[3, 3, 0, 0]} maxBarSize={30} background={{ fill: "var(--subtle)", radius: 3 }}>
                                        {history.map((entry, idx) => (
                                            <Cell
                                                key={idx}
                                                fill={
                                                    entry.score >= 80
                                                        ? "var(--primary)"
                                                        : entry.score >= 60
                                                            ? "var(--warning)"
                                                            : "var(--danger)"
                                                }
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {change !== null && (
                        <p
                            className={`mt-3 font-mono text-xs font-medium ${
                                change >= 0 ? "text-link" : "text-danger"
                            }`}
                        >
                            {change === 0
                                ? "Unchanged vs previous report"
                                : `${change > 0 ? "+" : ""}${change} pts vs previous report`}
                        </p>
                    )}
                </>
            )}

            {planTotal > 0 && (
                <div className="mt-5 border-t border-line pt-4">
                    <div className="flex items-baseline justify-between gap-3 text-xs">
                        <span className="font-medium text-fg">Active roadmap</span>
                        <span className="font-mono text-[11px] text-muted">
                            {done} / {planTotal} days
                        </span>
                    </div>
                    <div aria-hidden="true" className="mt-2 h-1.5 rounded-[2px] bg-subtle">
                        <div
                            className="h-1.5 rounded-[2px] bg-primary transition-all duration-300"
                            style={{ width: `${(done / planTotal) * 100}%` }}
                        />
                    </div>
                </div>
            )}
        </section>
    )
}

export default ProgressCard

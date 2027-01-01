import { panel } from "../../../ui/styles"
import { nextMilestone } from "../../dashboard/nextMilestone"

const HISTORY = 8

const ProgressCard = ({ reports: all = [] }) => {
    // Older reports have an AI estimate with no method, so they are not mixed with checked scores.
    const checked = all.filter((report) => report.scoreMethod)
    const reports = checked.length ? checked : all
    const scores = reports.map((report) => Number(report.matchScore) || 0)
    const total = scores.length
    const average = total ? Math.round(scores.reduce((sum, score) => sum + score, 0) / total) : 0
    const best = total ? Math.max(...scores) : 0
    // Reports arrive newest first, so index 0 is the latest.
    const change = total > 1 ? scores[0] - scores[1] : null
    const history = reports.slice(0, HISTORY).reverse()
    const plan = nextMilestone(all)?.report
    const done = plan?.completedDays?.length ?? 0

    return (
        <section aria-labelledby="progress-heading" className={panel}>
            <h2 id="progress-heading" className="font-semibold">Your progress</h2>

            {total === 0 ? (
                <p className="mt-3 text-sm text-muted">Run your first analysis and your match scores will show up here.</p>
            ) : (
                <>
                    <div className="mt-4 grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-2xl font-semibold">{average}%</p>
                            <p className="text-xs text-muted">Average match</p>
                        </div>
                        <div>
                            <p className="text-2xl font-semibold">{best}%</p>
                            <p className="text-xs text-muted">Best match</p>
                        </div>
                    </div>
                    <p className="mt-2 text-xs text-muted">
                        {checked.length === 0
                            ? `From ${total} earlier ${total === 1 ? "estimate" : "estimates"} with no published method.`
                            : checked.length < all.length
                                ? `From ${checked.length} of ${all.length} reports. Earlier estimates are left out.`
                                : `From all ${total} ${total === 1 ? "report" : "reports"}.`}
                    </p>

                    {history.length > 1 && (
                        <ol aria-label="Recent scores, oldest first" className="mt-5 flex h-20 items-end gap-1.5">
                            {history.map((report) => (
                                <li key={report._id} title={`${report.title}: ${report.matchScore}%`} className="flex h-full max-w-8 flex-1 items-end rounded bg-subtle">
                                    <span className="w-full rounded bg-primary" style={{ height: `${Math.max(Number(report.matchScore) || 0, 2)}%` }} />
                                    <span className="sr-only">{report.title}: {report.matchScore}%</span>
                                </li>
                            ))}
                        </ol>
                    )}

                    {change !== null && (
                        <p className={`mt-3 text-sm font-medium ${change >= 0 ? "text-success" : "text-danger"}`}>
                            {change === 0 ? "Same as your previous report" : `${change > 0 ? "+" : ""}${change} points since your previous report`}
                        </p>
                    )}
                </>
            )}

            {plan?.preparationPlan?.length > 0 && (
                <div className="mt-5 border-t border-line pt-4">
                    <p className="flex justify-between gap-3 text-sm"><span>Current roadmap</span><span className="text-muted">{done} of {plan.preparationPlan.length} days</span></p>
                    <div aria-hidden className="mt-2 h-1.5 rounded-full bg-subtle">
                        <div className="h-1.5 rounded-full bg-primary" style={{ width: `${(done / plan.preparationPlan.length) * 100}%` }} />
                    </div>
                </div>
            )}
        </section>
    )
}

export default ProgressCard

/**
 * The first unticked day of the plan the user is working through: the newest report
 * with any day ticked, otherwise the newest report. `reports` is newest first.
 */
export const nextMilestone = (reports) => {
    const report = reports.find((r) => r.completedDays?.length) ?? reports[0]
    const done = new Set(report?.completedDays)
    const day = [ ...(report?.preparationPlan ?? []) ].sort((a, b) => a.day - b.day).find((d) => !done.has(d.day))
    return day ? { report, day } : null
}

const ProgressCard = ({ reports: all = [] }) => {
    const checked = all.filter((report) => report.scoreMethod)
    const reports = checked.length ? checked : all
    const scores = reports.map((report) => Number(report.matchScore) || 0)
    const total = scores.length
    const average = total ? Math.round(scores.reduce((sum, score) => sum + score, 0) / total) : 0
    const best = total ? Math.max(...scores) : 0
    // Reports arrive newest first, so index 0 is the latest.
    const change = total > 1 ? scores[0] - scores[1] : null

    return (
        <div className="w-full max-w-xs rounded-2xl border border-slate-800 bg-[#0f172a] p-5 shadow-xl shadow-black/20">
            <div className="mb-5 flex items-center justify-between">
                <span className="text-sm font-semibold uppercase tracking-widest text-sky-400">Your progress</span>
                {total > 0 && <span className="text-xs text-slate-500">{total} {total === 1 ? "report" : "reports"}</span>}
            </div>

            {total === 0 ? (
                <p className="text-sm leading-relaxed text-slate-400">
                    Run your first analysis and your match scores will show up here, so you can see them improve.
                </p>
            ) : (
                <>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-2xl font-black text-white">{average}%</p>
                            <p className="mt-1 text-xs text-slate-500">Average match</p>
                        </div>
                        <div>
                            <p className="text-2xl font-black text-white">{best}%</p>
                            <p className="mt-1 text-xs text-slate-500">Best match</p>
                        </div>
                    </div>

                    {change !== null && (
                        <p className={`mt-5 flex items-center gap-2 text-sm font-medium ${change >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                            <span className="material-symbols-outlined text-[18px]">{change >= 0 ? "trending_up" : "trending_down"}</span>
                            {change === 0
                                ? "Same as your previous report"
                                : `${change > 0 ? "+" : ""}${change} points since your previous report`}
                        </p>
                    )}
                </>
            )}
        </div>
    )
}

export default ProgressCard

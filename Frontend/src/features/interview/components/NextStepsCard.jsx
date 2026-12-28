const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 }
const SEVERITY_STYLE = {
    high: "bg-rose-500/10 text-rose-300 border-rose-500/30",
    medium: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    low: "bg-sky-500/10 text-sky-300 border-sky-500/30",
}

const NextStepsCard = ({ report, onOpenRoadmap }) => {
    const gaps = [...(report.skillGaps || [])].sort(
        (a, b) => (SEVERITY_ORDER[a.severity] ?? 3) - (SEVERITY_ORDER[b.severity] ?? 3)
    )
    const days = report.preparationPlan?.length || 0
    const [first, ...rest] = gaps

    return (
        <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0f172a] p-5 shadow-xl shadow-black/20">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-500"></div>

            <span className="mb-4 block text-xs uppercase tracking-[0.2em] text-sky-400">Where to start</span>

            {first ? (
                <>
                    <p className="text-base leading-relaxed text-slate-200">
                        Close your biggest gap first:{" "}
                        <span className="font-bold text-white">{first.skill}</span>
                        <span className={`ml-2 rounded-full border px-2 py-0.5 align-middle text-[10px] font-bold uppercase ${SEVERITY_STYLE[first.severity] || SEVERITY_STYLE.low}`}>
                            {first.severity}
                        </span>
                    </p>

                    {rest.length > 0 && (
                        <p className="mt-3 text-sm text-slate-400">
                            Then: {rest.slice(0, 3).map((gap) => gap.skill).join(", ")}
                            {rest.length > 3 ? ` and ${rest.length - 3} more` : ""}.
                        </p>
                    )}
                </>
            ) : (
                <p className="text-base leading-relaxed text-slate-200">
                    No major skill gaps found for this role. Spend your time practising the questions.
                </p>
            )}

            {days > 0 && (
                <button
                    type="button"
                    onClick={onOpenRoadmap}
                    className="mt-5 text-sm font-semibold text-sky-400 transition hover:text-sky-300 cursor-pointer"
                >
                    Open your {days}-day roadmap →
                </button>
            )}
        </section>
    )
}

export default NextStepsCard

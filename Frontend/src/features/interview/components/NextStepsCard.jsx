const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 }
const SEVERITY_STYLE = {
    high: "bg-danger/10 text-danger border-danger/30",
    medium: "bg-warning/10 text-warning border-warning/30",
    low: "bg-primary/10 text-link border-primary/30",
}

const NextStepsCard = ({ report, onOpenRoadmap }) => {
    const gaps = [...(report.skillGaps || [])].sort(
        (a, b) => (SEVERITY_ORDER[a.severity] ?? 3) - (SEVERITY_ORDER[b.severity] ?? 3)
    )
    const days = report.preparationPlan?.length || 0
    const [first, ...rest] = gaps

    return (
        <section className="relative overflow-hidden rounded-2xl border border-line bg-card p-5 shadow-sm">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-primary to-primary"></div>

            <span className="mb-4 block text-xs uppercase tracking-[0.2em] text-link">Where to start</span>

            {first ? (
                <>
                    <p className="text-base leading-relaxed text-fg-soft">
                        Close your biggest gap first:{" "}
                        <span className="font-bold text-fg">{first.skill}</span>
                        <span className={`ml-2 rounded-full border px-2 py-0.5 align-middle text-[10px] font-bold uppercase ${SEVERITY_STYLE[first.severity] || SEVERITY_STYLE.low}`}>
                            {first.severity}
                        </span>
                    </p>

                    {rest.length > 0 && (
                        <p className="mt-3 text-sm text-muted">
                            Then: {rest.slice(0, 3).map((gap) => gap.skill).join(", ")}
                            {rest.length > 3 ? ` and ${rest.length - 3} more` : ""}.
                        </p>
                    )}
                </>
            ) : (
                <p className="text-base leading-relaxed text-fg-soft">
                    No major skill gaps found for this role. Spend your time practising the questions.
                </p>
            )}

            {days > 0 && (
                <button
                    type="button"
                    onClick={onOpenRoadmap}
                    className="mt-5 text-sm font-semibold text-link transition hover:text-link cursor-pointer"
                >
                    Open your {days}-day roadmap →
                </button>
            )}
        </section>
    )
}

export default NextStepsCard

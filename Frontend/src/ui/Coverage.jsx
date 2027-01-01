/** One segment per requirement of the job: deep signal forest if proven, vermilion red-pen hatch if missing. */
const Coverage = ({ requirements, className = "h-2", showLegend = false }) => {
    if (!requirements?.length) return null
    const met = requirements.filter((item) => item.met).length
    const missing = requirements.length - met

    return (
        <div className="w-full">
            <span
                role="img"
                aria-label={`${met} of ${requirements.length} requirements shown`}
                className={`flex w-full gap-[3px] ${className}`}
            >
                {[...requirements]
                    .sort((a, b) => Number(b.met) - Number(a.met))
                    .map((item, index) => (
                        <span
                            key={index}
                            title={item.name ? `${item.name}: ${item.met ? "Shown in resume" : "Missing"}` : undefined}
                            className={`min-w-0 flex-1 rounded-[2px] transition-opacity ${
                                item.met ? "bg-primary" : "hatched"
                            }`}
                        />
                    ))}
            </span>
            {showLegend && (
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                        <span aria-hidden="true" className="h-2 w-2 rounded-[1px] bg-primary" />
                        {met} proven
                    </span>
                    {missing > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                            <span aria-hidden="true" className="hatched h-2 w-2 rounded-[1px]" />
                            {missing} missing
                        </span>
                    )}
                </div>
            )}
        </div>
    )
}

export default Coverage

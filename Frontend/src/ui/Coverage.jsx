/** One segment per requirement of the job: filled if the resume shows it, red stripes if not. */
const Coverage = ({ requirements, className = "h-2.5" }) => {
    if (!requirements?.length) return null
    const met = requirements.filter((item) => item.met).length

    return (
        <span role="img" aria-label={`${met} of ${requirements.length} requirements shown`} className={`flex w-full gap-0.5 ${className}`}>
            {[ ...requirements ].sort((a, b) => Number(b.met) - Number(a.met)).map((item, index) => (
                <span key={index} className={`min-w-0 flex-1 rounded-[2px] ${item.met ? "bg-primary" : "hatched"}`} />
            ))}
        </span>
    )
}

export default Coverage

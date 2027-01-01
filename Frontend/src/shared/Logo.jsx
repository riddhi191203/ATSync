// ATSync mark: two sync arcs around a check. Keep public/favicon.svg in step with it.
export const BrandMark = ({ className = "h-6 w-6" }) => (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
        <rect width="32" height="32" rx="8" fill="var(--primary)" />
        <g strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M24.5 12.5A9.2 9.2 0 0 0 8 13M7.5 19.5A9.2 9.2 0 0 0 24 19" stroke="var(--on-primary)" />
            <path d="M12 16.3l2.9 2.8 5.3-5.8" stroke="#8CE2B5" />
        </g>
    </svg>
)

const Logo = ({ compact = false, markClassName = "h-[1.35em] w-[1.35em]" }) => (
    <span className="inline-flex items-center gap-2.5 align-middle select-none">
        <BrandMark className={markClassName} />
        {!compact && (
            <span className="inline-flex items-baseline gap-1.5 leading-none tracking-[-0.025em]">
                <span className="font-sans font-bold text-fg">ATSync</span>
                <span className="font-mono text-[0.58em] font-medium uppercase tracking-[0.14em] text-link">
                    AI
                </span>
            </span>
        )}
    </span>
)

export default Logo

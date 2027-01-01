// Subtle warm-paper shimmer blocks sized to prevent layout shift.
const Skeleton = ({ className = "h-24" }) => (
    <div aria-hidden="true" className={`animate-pulse rounded-lg border border-line/60 bg-subtle/80 motion-reduce:animate-none ${className}`} />
)

export default Skeleton

export const PageSkeleton = ({ label }) => (
    <div role="status" aria-label={label} className="space-y-5">
        <Skeleton className="h-20" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
        </div>
        <Skeleton className="h-64" />
    </div>
)

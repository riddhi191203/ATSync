// A grey block the size of what is coming, so the page does not jump when it arrives.
const Skeleton = ({ className = "h-24" }) => (
    <div aria-hidden className={`animate-pulse rounded-xl bg-subtle motion-reduce:animate-none ${className}`} />
)

export default Skeleton

// The shape of a page while its data loads.
export const PageSkeleton = ({ label }) => (
    <div role="status" aria-label={label} className="space-y-4">
        <Skeleton className="h-16" />
        <Skeleton />
        <Skeleton className="h-64" />
    </div>
)

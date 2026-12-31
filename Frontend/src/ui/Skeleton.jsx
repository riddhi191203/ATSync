// A grey block the size of what is coming, so the page does not jump when it arrives.
const Skeleton = ({ className = "h-24" }) => (
    <div aria-hidden className={`animate-pulse rounded-xl bg-subtle motion-reduce:animate-none ${className}`} />
)

export default Skeleton

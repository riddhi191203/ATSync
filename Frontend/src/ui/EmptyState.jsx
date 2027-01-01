// What a list says before it has anything in it, and what to do about that.
const EmptyState = ({ title, text }) => (
    <div className="rounded-2xl border border-dashed border-line-strong p-8 text-center">
        <p className="font-semibold">{title}</p>
        {text && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{text}</p>}
    </div>
)

export default EmptyState

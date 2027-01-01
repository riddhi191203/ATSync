// Restrained architectural empty state with optional icon and primary action.
const EmptyState = ({ title, text, icon: Icon, children }) => (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-line-strong bg-card/60 px-6 py-12 text-center">
        {Icon && (
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-line bg-subtle text-muted">
                <Icon className="h-4.5 w-4.5" strokeWidth={1.6} aria-hidden="true" />
            </span>
        )}
        <p className="font-display text-2xl leading-tight text-fg">{title}</p>
        {text && <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{text}</p>}
        {children && <div className="mt-5">{children}</div>}
    </div>
)

export default EmptyState

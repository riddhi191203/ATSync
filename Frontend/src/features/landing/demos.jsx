const chip = "rounded-lg border border-line-strong bg-page px-2.5 py-1 text-xs"
export const row = "flex items-center justify-between gap-3 rounded-lg border border-line bg-page px-3 py-2 text-xs"

export const Chips = ({ items }) => (
    <div className="flex flex-wrap gap-2">{items.map((item) => <span key={item} className={chip}>{item}</span>)}</div>
)
export const Rows = ({ items }) => (
    <div className="space-y-2">
        {items.map(([ left, right ]) => <p key={left} className={row}><span className="min-w-0 truncate">{left}</span><span className="shrink-0 text-muted">{right}</span></p>)}
    </div>
)
export const Bar = ({ value }) => (
    <div className="h-2 rounded-full bg-subtle"><div className="h-2 rounded-full bg-primary" style={{ width: `${value}%` }} /></div>
)

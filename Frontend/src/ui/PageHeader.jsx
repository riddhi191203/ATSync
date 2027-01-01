import { eyebrow as eyebrowClass } from "./styles"

// Editorial page header: restrained serif title, concise brief, contextual actions, clean hairline rule.
const PageHeader = ({ title, description, eyebrow, children }) => (
    <header className="mb-7 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
            {eyebrow && <p className={`mb-1.5 ${eyebrowClass}`}>{eyebrow}</p>}
            <h1 className="font-display break-words text-[2rem] leading-[1.06] tracking-[-0.01em] text-fg sm:text-[2.5rem]">
                {title}
            </h1>
            {description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
            )}
        </div>
        {children && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{children}</div>}
    </header>
)

export default PageHeader

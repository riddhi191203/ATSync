// The title of a page, what it is for, and its main action if it has one.
const PageHeader = ({ title, description, children }) => (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
            <h1 className="break-words text-3xl font-semibold sm:text-[2.125rem]">{title}</h1>
            {description && <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>}
        </div>
        {children}
    </header>
)

export default PageHeader

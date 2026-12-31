// Shared loading and error states. `fullScreen` is for pages outside the app layout.
const Frame = ({ fullScreen, children, ...props }) => {
    const Tag = fullScreen ? "main" : "div"
    return (
        <Tag className={`flex items-center justify-center px-6 ${fullScreen ? "min-h-screen" : "min-h-[60vh]"}`}>
            <div className="flex w-full max-w-md flex-col items-center gap-5 text-center" {...props}>
                {children}
            </div>
        </Tag>
    )
}

export const Loading = ({ title, text, fullScreen }) => (
    <Frame fullScreen={fullScreen} role="status">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-sky-500 border-t-transparent motion-reduce:animate-none" />
        <div>
            <h1 className="text-xl font-semibold leading-snug text-white">{title}</h1>
            {text && <p className="mt-2 text-sm text-slate-400">{text}</p>}
        </div>
    </Frame>
)

export const ErrorState = ({ title, text, onRetry, children, fullScreen }) => (
    <Frame fullScreen={fullScreen} role="alert">
        <h1 className="text-xl font-semibold text-white">{title}</h1>
        {text && <p className="text-sm text-slate-300">{text}</p>}
        <div className="flex flex-wrap justify-center gap-3">
            <button
                type="button"
                onClick={onRetry}
                className="cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-400"
            >
                Try again
            </button>
            {children}
        </div>
    </Frame>
)

export const Alert = ({ message, className = "" }) =>
    message ? (
        <p role="alert" className={`rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300 ${className}`}>
            {message}
        </p>
    ) : null

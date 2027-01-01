import { AlertCircle, Loader2 } from "lucide-react"
import { primary } from "./styles"

const Frame = ({ fullScreen, children, ...props }) => {
    const Tag = fullScreen ? "main" : "div"
    return (
        <Tag className={`flex items-center justify-center px-6 ${fullScreen ? "min-h-screen bg-page" : "min-h-[58vh]"}`}>
            <div className="flex w-full max-w-md flex-col items-center gap-4 text-center" {...props}>
                {children}
            </div>
        </Tag>
    )
}

export const Loading = ({ title, text, fullScreen }) => (
    <Frame fullScreen={fullScreen} role="status">
        <Loader2 className="h-7 w-7 animate-spin text-link motion-reduce:animate-none" strokeWidth={1.75} aria-hidden="true" />
        <div>
            <h1 className="font-display text-3xl leading-tight text-fg">{title}</h1>
            {text && <p className="mt-1.5 text-sm text-muted">{text}</p>}
        </div>
    </Frame>
)

export const ErrorState = ({ title, text, onRetry, children, fullScreen }) => (
    <Frame fullScreen={fullScreen} role="alert">
        <span className="flex h-11 w-11 items-center justify-center rounded-md border border-danger/30 bg-danger-soft text-danger">
            <AlertCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div>
            <h1 className="font-display text-3xl leading-tight text-fg">{title}</h1>
            {text && <p className="mt-1.5 text-sm text-fg-soft">{text}</p>}
        </div>
        <div className="mt-1 flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={onRetry} className={primary}>
                Try again
            </button>
            {children}
        </div>
    </Frame>
)

export const Alert = ({ message, className = "" }) =>
    message ? (
        <p
            role="alert"
            className={`flex items-start gap-2.5 rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger ${className}`}
        >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <span className="min-w-0 break-words">{message}</span>
        </p>
    ) : null

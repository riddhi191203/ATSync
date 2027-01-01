import { useState } from "react"

// Asks cleanly in place before destructive actions, without native browser dialogs.
const ConfirmButton = ({ label, question, onConfirm, className = "" }) => {
    const [asking, setAsking] = useState(false)
    const [busy, setBusy] = useState(false)

    if (!asking) {
        return (
            <button
                type="button"
                onClick={() => setAsking(true)}
                className={`inline-flex min-h-6 cursor-pointer items-center text-sm text-muted transition-colors hover:text-danger ${className}`}
            >
                {label}
            </button>
        )
    }

    return (
        <span
            role="group"
            aria-label={question}
            className={`inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-danger/30 bg-danger-soft px-2.5 py-1 text-xs ${className}`}
        >
            <span className="font-medium text-fg">{question}</span>
            <button
                type="button"
                disabled={busy}
                onClick={async () => {
                    setBusy(true)
                    try {
                        await onConfirm()
                    } finally {
                        setBusy(false)
                        setAsking(false)
                    }
                }}
                className="min-h-6 cursor-pointer font-semibold text-danger hover:underline disabled:opacity-60"
            >
                Yes, delete
            </button>
            <button
                type="button"
                autoFocus
                onClick={() => setAsking(false)}
                className="min-h-6 cursor-pointer text-muted hover:text-fg"
            >
                Cancel
            </button>
        </span>
    )
}

export default ConfirmButton

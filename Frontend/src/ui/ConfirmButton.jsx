import { useState } from "react"

// Asks in place before anything is deleted, without a browser dialog.
const ConfirmButton = ({ label, question, onConfirm, className = "" }) => {
    const [asking, setAsking] = useState(false)
    const [busy, setBusy] = useState(false)

    if (!asking) {
        return (
            <button type="button" onClick={() => setAsking(true)} className={`inline-flex min-h-6 cursor-pointer items-center text-sm text-muted hover:text-danger ${className}`}>
                {label}
            </button>
        )
    }

    return (
        <span role="group" aria-label={question} className={`flex flex-wrap items-center gap-3 text-sm ${className}`}>
            <span className="text-fg-soft">{question}</span>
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
            <button type="button" autoFocus onClick={() => setAsking(false)} className="min-h-6 cursor-pointer text-muted hover:text-fg">
                Cancel
            </button>
        </span>
    )
}

export default ConfirmButton

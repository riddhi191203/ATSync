import { useState } from "react"

// Asks in place before anything is deleted, without a browser dialog.
const ConfirmButton = ({ label, question, onConfirm, className = "" }) => {
    const [asking, setAsking] = useState(false)
    const [busy, setBusy] = useState(false)

    if (!asking) {
        return (
            <button type="button" onClick={() => setAsking(true)} className={`cursor-pointer text-sm text-slate-400 hover:text-rose-400 ${className}`}>
                {label}
            </button>
        )
    }

    return (
        <span role="group" aria-label={question} className={`flex flex-wrap items-center gap-3 text-sm ${className}`}>
            <span className="text-slate-300">{question}</span>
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
                className="cursor-pointer font-semibold text-rose-400 hover:text-rose-300 disabled:opacity-60"
            >
                Yes, delete
            </button>
            <button type="button" autoFocus onClick={() => setAsking(false)} className="cursor-pointer text-slate-400 hover:text-white">
                Cancel
            </button>
        </span>
    )
}

export default ConfirmButton

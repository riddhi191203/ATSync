import { useEffect, useRef } from "react"

// The browser's own modal dialog: it keeps the keyboard inside and closes on Escape.
const Dialog = ({ title, onClose, children }) => {
    const ref = useRef(null)

    useEffect(() => {
        const dialog = ref.current
        if (!dialog.open) dialog.showModal?.()
        return () => dialog.close?.()
    }, [])

    return (
        <dialog
            ref={ref}
            aria-label={title}
            onCancel={(event) => { event.preventDefault(); onClose() }}
            onClick={(event) => event.target === event.currentTarget && onClose()}
            className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-line bg-card p-0 text-fg shadow-xl backdrop:bg-black/50"
        >
            <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-fg">
                        <span aria-hidden className="material-symbols-outlined">close</span>
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    )
}

export default Dialog

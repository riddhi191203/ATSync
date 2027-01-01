import { useEffect, useRef } from "react"
import { X } from "lucide-react"

// Native modal dialog: focus-trapped, closes cleanly on Escape and backdrop click.
const Dialog = ({ title, onClose, children, maxWidth = "max-w-lg" }) => {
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
            className={`m-auto w-[calc(100%-2rem)] ${maxWidth} overflow-hidden rounded-lg border border-line-strong bg-elevated p-0 text-fg float-shadow backdrop:bg-[#0e0e0c]/55 backdrop:backdrop-blur-[2px]`}
        >
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <h2 className="font-display text-2xl leading-none text-fg">{title}</h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-fg"
                >
                    <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
            </div>
            <div className="p-5 sm:p-6">{children}</div>
        </dialog>
    )
}

export default Dialog

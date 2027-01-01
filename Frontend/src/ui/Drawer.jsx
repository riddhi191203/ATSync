import { useEffect, useRef } from "react"
import { X } from "lucide-react"

// Slide-over dossier drawer pinned to the right edge.
const Drawer = ({ title, onClose, children }) => {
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
            className="drawer m-0 ml-auto h-full max-h-full w-full max-w-lg border-l border-line-strong bg-elevated p-0 text-fg float-shadow backdrop:bg-[#0e0e0c]/55 backdrop:backdrop-blur-[2px]"
        >
            <div className="flex h-full flex-col">
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-3.5 sm:px-6">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                        {title}
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-fg"
                    >
                        <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                </div>
                <div className="studio-scroll min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
                    {children}
                </div>
            </div>
        </dialog>
    )
}

export default Drawer

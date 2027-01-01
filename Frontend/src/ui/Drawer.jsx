import { useEffect, useRef } from "react"

// A modal dialog pinned to the right edge: details without leaving the list.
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
            className="drawer m-0 ml-auto h-full max-h-full w-full max-w-md border-l border-line bg-card p-0 text-fg shadow-xl backdrop:bg-black/50"
        >
            <div className="h-full overflow-y-auto p-5 sm:p-6">
                <div className="flex justify-end">
                    <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-fg">
                        <span aria-hidden className="material-symbols-outlined">close</span>
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    )
}

export default Drawer

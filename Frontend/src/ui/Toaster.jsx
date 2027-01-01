import { useEffect, useState } from "react"
import { TOAST_EVENT } from "./toast"

const LASTS_MS = 4000

const Toaster = () => {
    const [items, setItems] = useState([])

    useEffect(() => {
        let next = 0
        const show = (event) => {
            const id = ++next
            setItems((current) => [ ...current, { id, message: event.detail } ])
            window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), LASTS_MS)
        }
        window.addEventListener(TOAST_EVENT, show)
        return () => window.removeEventListener(TOAST_EVENT, show)
    }, [])

    return (
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2">
            {items.map((item) => (
                <p key={item.id} className="page-enter flex items-center gap-2 rounded-lg border border-line-strong bg-card px-4 py-3 text-sm shadow-lg">
                    <span aria-hidden className="material-symbols-outlined text-success">check_circle</span>
                    {item.message}
                </p>
            ))}
        </div>
    )
}

export default Toaster

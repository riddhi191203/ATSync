import { useEffect, useState } from "react"
import { AnimatePresence, motion as Motion } from "framer-motion"
import { CheckCircle2 } from "lucide-react"
import { EASE_ARCHITECT } from "./motion"
import { TOAST_EVENT } from "./toast"

const LASTS_MS = 4000

const Toaster = () => {
    const [items, setItems] = useState([])

    useEffect(() => {
        let next = 0
        const show = (event) => {
            const id = ++next
            setItems((current) => [...current, { id, message: event.detail }])
            window.setTimeout(
                () => setItems((current) => current.filter((item) => item.id !== id)),
                LASTS_MS
            )
        }
        window.addEventListener(TOAST_EVENT, show)
        return () => window.removeEventListener(TOAST_EVENT, show)
    }, [])

    return (
        <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2"
        >
            <AnimatePresence>
                {items.map((item) => (
                    <Motion.p
                        key={item.id}
                        initial={{ opacity: 0, y: 12, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.22, ease: EASE_ARCHITECT }}
                        className="flex items-center gap-2.5 rounded-md border border-line-strong bg-elevated px-4 py-2.5 text-sm font-medium text-fg float-shadow"
                    >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-link" strokeWidth={2} aria-hidden="true" />
                        {item.message}
                    </Motion.p>
                ))}
            </AnimatePresence>
        </div>
    )
}

export default Toaster

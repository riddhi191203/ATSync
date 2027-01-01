import { useSyncExternalStore } from "react"

const query = () => window.matchMedia?.("(min-width: 1024px)")

/** True where there is room for a second pane beside a list. */
export const useWide = () => useSyncExternalStore(
    (changed) => {
        const media = query()
        media?.addEventListener("change", changed)
        return () => media?.removeEventListener("change", changed)
    },
    () => query()?.matches ?? true
)

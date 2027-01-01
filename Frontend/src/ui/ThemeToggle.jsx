import { useSyncExternalStore } from "react"
import { isDark, setTheme, watchTheme } from "./theme"

const ThemeToggle = ({ className = "h-10 w-10 rounded-lg border border-line-strong bg-card" }) => {
    const dark = useSyncExternalStore(watchTheme, isDark)

    return (
        <button
            type="button"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-label="Dark theme"
            aria-pressed={dark}
            title={dark ? "Switch to light theme" : "Switch to dark theme"}
            className={`flex shrink-0 cursor-pointer items-center justify-center text-fg-soft hover:text-fg ${className}`}
        >
            <span aria-hidden className="material-symbols-outlined">{dark ? "light_mode" : "dark_mode"}</span>
        </button>
    )
}

export default ThemeToggle

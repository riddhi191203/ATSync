import { useState } from "react"

// index.html applies the saved choice before the app loads.
const ThemeToggle = () => {
    const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark")

    const toggle = () => {
        const theme = dark ? "light" : "dark"
        document.documentElement.dataset.theme = theme
        try {
            localStorage.setItem("atsync_theme", theme)
        } catch {
            // The choice then lasts until the page is reloaded.
        }
        setDark(!dark)
    }

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label="Dark theme"
            aria-pressed={dark}
            title={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line-strong bg-card text-fg-soft hover:text-fg"
        >
            <span aria-hidden className="material-symbols-outlined">{dark ? "light_mode" : "dark_mode"}</span>
        </button>
    )
}

export default ThemeToggle

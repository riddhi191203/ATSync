import { useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"
import { isDark, setTheme, watchTheme } from "./theme"

const ThemeToggle = ({
    className = "h-9 w-9 rounded-md border border-line-strong bg-card hover:bg-subtle/70",
}) => {
    const dark = useSyncExternalStore(watchTheme, isDark)

    return (
        <button
            type="button"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-label="Dark theme"
            aria-pressed={dark}
            title={dark ? "Switch to light theme" : "Switch to dark theme"}
            className={`flex shrink-0 cursor-pointer items-center justify-center text-fg-soft transition-colors hover:text-fg ${className}`}
        >
            {dark ? (
                <Sun className="h-[16px] w-[16px]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
                <Moon className="h-[16px] w-[16px]" strokeWidth={1.75} aria-hidden="true" />
            )}
        </button>
    )
}

export default ThemeToggle

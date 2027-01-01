const KEY = "atsync_theme"
const EVENT = "atsync:theme"
const system = () => window.matchMedia?.("(prefers-color-scheme: dark)")

/** "light", "dark" or "system". index.html applies it before the app loads. */
export const themeChoice = () => {
    try {
        return localStorage.getItem(KEY) || "system"
    } catch {
        return "system"
    }
}

const apply = (dark) => {
    if (dark) document.documentElement.dataset.theme = "dark"
    else delete document.documentElement.dataset.theme
    window.dispatchEvent(new Event(EVENT))
}

export const setTheme = (choice) => {
    try {
        if (choice === "system") localStorage.removeItem(KEY)
        else localStorage.setItem(KEY, choice)
    } catch {
        // The choice then lasts until the page is reloaded.
    }
    apply(choice === "system" ? Boolean(system()?.matches) : choice === "dark")
}

export const isDark = () => document.documentElement.dataset.theme === "dark"

export const watchTheme = (changed) => {
    const media = system()
    const follow = () => themeChoice() === "system" && apply(media.matches)
    window.addEventListener(EVENT, changed)
    media?.addEventListener("change", follow)
    return () => {
        window.removeEventListener(EVENT, changed)
        media?.removeEventListener("change", follow)
    }
}

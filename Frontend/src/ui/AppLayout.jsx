import { useState } from "react"
import { Link, Outlet, useLocation } from "react-router"
import { useAuth } from "../features/auth/hooks/useAuth"
import Logo from "../shared/Logo"

// A section appears here only once it works. On desktop the ones marked `more`
// share a menu, because the header has no room for them all.
const SECTIONS = [
    { to: "/", label: "Dashboard", icon: "dashboard", matches: (path) => path === "/" },
    { to: "/jobs", label: "Jobs", icon: "travel_explore", matches: (path) => path.startsWith("/jobs") },
    { to: "/applications", label: "Applications", icon: "work", matches: (path) => path.startsWith("/applications") },
    { to: "/resumes", label: "Resumes", icon: "folder_shared", matches: (path) => path.startsWith("/resumes") },
    { to: "/reports", label: "Reports", icon: "description", matches: (path) => path.startsWith("/reports") || path.startsWith("/interview") },
    { to: "/skills", label: "Skills", icon: "psychology", matches: (path) => path.startsWith("/skills"), more: true },
    { to: "/practice", label: "Practice", icon: "record_voice_over", matches: (path) => path.startsWith("/practice"), more: true },
    { to: "/copilot", label: "Copilot", icon: "forum", matches: (path) => path.startsWith("/copilot"), more: true },
    { to: "/portfolio", label: "Portfolio", icon: "collections_bookmark", matches: (path) => path.startsWith("/portfolio"), more: true },
]

const AppLayout = ({ children }) => {
    const { user, handleLogout } = useAuth()
    const { pathname } = useLocation()
    // Remembering where the menu was opened closes it on any navigation.
    const [menuOpenAt, setMenuOpenAt] = useState(null)
    const menuOpen = menuOpenAt === pathname
    const [moreOpenAt, setMoreOpenAt] = useState(null)
    const moreOpen = moreOpenAt === pathname
    const moreActive = SECTIONS.some((section) => section.more && section.matches(pathname))

    const links = (sections, className) => sections.map((section) => {
        const active = section.matches(pathname)
        return (
            <Link
                key={section.to}
                to={section.to}
                onClick={() => {
                    setMenuOpenAt(null)
                    setMoreOpenAt(null)
                }}
                aria-current={active ? "page" : undefined}
                className={`${className} ${active ? "font-semibold text-sky-400" : "text-slate-400 hover:text-white"}`}
            >
                {/* Icons are for the mobile menu; the header has no room for them.
                    A wrapper hides them, because the icon font's styles override a class on the icon. */}
                <span aria-hidden className="flex xl:hidden">
                    <span className="material-symbols-outlined text-[18px]">{section.icon}</span>
                </span>
                {section.label}
            </Link>
        )
    })

    return (
        <div className="flex min-h-screen flex-col scheme-dark bg-[#020617] text-left text-white">
            <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-sky-500 focus:px-4 focus:py-2">
                Skip to content
            </a>

            <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#020617]/90 backdrop-blur-xl">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
                    <div className="flex items-center gap-10">
                        <Link to="/" className="shrink-0 whitespace-nowrap text-2xl font-bold tracking-tight text-white">
                            <Logo />
                        </Link>
                        <nav aria-label="Main" className="hidden items-center gap-6 xl:flex">
                            {links(SECTIONS.filter((section) => !section.more), "flex items-center gap-2 text-sm transition")}
                            {/* Closes on Escape, or when focus leaves it. */}
                            <div
                                className="relative"
                                onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setMoreOpenAt(null)}
                                onKeyDown={(event) => {
                                    if (event.key !== "Escape") return
                                    setMoreOpenAt(null)
                                    event.currentTarget.querySelector("button").focus()
                                }}
                            >
                                <button
                                    type="button"
                                    // Safari does not focus a clicked button by itself, and closing depends on it.
                                    onClick={(event) => {
                                        event.currentTarget.focus()
                                        setMoreOpenAt(moreOpen ? null : pathname)
                                    }}
                                    aria-expanded={moreOpen}
                                    className={`flex cursor-pointer items-center gap-1 text-sm transition ${moreActive ? "font-semibold text-sky-400" : "text-slate-400 hover:text-white"}`}
                                >
                                    More
                                    <span aria-hidden className="material-symbols-outlined text-[18px]">expand_more</span>
                                </button>
                                {moreOpen && (
                                    // Safari would otherwise blur the button, and close the menu, before the click.
                                    <div onMouseDown={(event) => event.preventDefault()} className="absolute left-0 top-full mt-3 flex w-44 flex-col rounded-xl border border-slate-700 bg-[#0f172a] p-2 shadow-xl">
                                        {links(SECTIONS.filter((section) => section.more), "rounded-lg px-3 py-2 text-sm hover:bg-slate-800")}
                                    </div>
                                )}
                            </div>
                        </nav>
                    </div>

                    <div className="hidden items-center gap-3 xl:flex">
                        <Link to="/account" title="Your account" className="flex items-center gap-3 text-slate-300 hover:text-white">
                            <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 font-bold uppercase text-white">
                                {user?.username?.[0] || "U"}
                            </span>
                            <span className="hidden max-w-40 truncate text-sm xl:inline">{user?.username}</span>
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="cursor-pointer rounded-xl border border-slate-700 bg-[#0f172a] px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                        >
                            Logout
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMenuOpenAt(menuOpen ? null : pathname)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-[#0f172a] text-slate-300 xl:hidden"
                    >
                        <span aria-hidden className="material-symbols-outlined">{menuOpen ? "close" : "menu"}</span>
                    </button>
                </div>

                {menuOpen && (
                    <nav aria-label="Main" className="flex flex-col gap-2 border-t border-slate-800 bg-[#020617] px-6 py-4 xl:hidden">
                        {links(SECTIONS, "flex items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-slate-800")}
                        <Link to="/account" onClick={() => setMenuOpenAt(null)} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
                            <span aria-hidden className="material-symbols-outlined text-[18px]">account_circle</span>
                            Account
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-rose-400 hover:bg-rose-500/10"
                        >
                            <span aria-hidden className="material-symbols-outlined text-[18px]">logout</span>
                            Logout ({user?.username})
                        </button>
                    </nav>
                )}
            </header>

            <main id="content" className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
                {children ?? <Outlet />}
            </main>

            <footer className="mt-16 border-t border-slate-800 py-8">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
                    <span className="text-lg font-bold">ATSync AI</span>
                    <span className="text-sm text-slate-500">© {new Date().getFullYear()} ATSync AI</span>
                </div>
            </footer>
        </div>
    )
}

export default AppLayout

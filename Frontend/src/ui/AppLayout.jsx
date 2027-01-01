import { useEffect, useRef, useState } from "react"
import { Link, Outlet, useLocation } from "react-router"
import { useAuth } from "../features/auth/hooks/useAuth"
import Logo from "../shared/Logo"
import ThemeToggle from "./ThemeToggle"

const under = (to) => (path) => path.startsWith(to)

// A page appears here only once it works.
const GROUPS = [
    {
        label: "Overview",
        items: [ { to: "/dashboard", label: "Dashboard", icon: "dashboard", matches: (path) => path === "/dashboard" || path === "/" } ]
    },
    {
        label: "Career tools",
        items: [
            { to: "/analyze", label: "Resume analysis", icon: "troubleshoot", matches: under("/analyze") },
            { to: "/jobs", label: "Jobs", icon: "travel_explore", matches: under("/jobs") },
            { to: "/applications", label: "Applications", icon: "work", matches: under("/applications") },
            { to: "/skills", label: "Skills", icon: "psychology", matches: under("/skills") },
            { to: "/practice", label: "Interview practice", icon: "record_voice_over", matches: under("/practice") },
            { to: "/copilot", label: "Copilot", icon: "forum", matches: under("/copilot") }
        ]
    },
    {
        label: "Workspace",
        items: [
            { to: "/resumes", label: "My resumes", icon: "folder_shared", matches: under("/resumes") },
            { to: "/reports", label: "Reports", icon: "description", matches: (path) => path.startsWith("/reports") || path.startsWith("/interview") },
            { to: "/portfolio", label: "Portfolio", icon: "collections_bookmark", matches: under("/portfolio") }
        ]
    }
]

const STORAGE = "atsync_sidebar"
const read = () => {
    try {
        return localStorage.getItem(STORAGE)
    } catch {
        return null
    }
}

// Below 1280px there is little room beside the pages, so the sidebar starts as icons.
const startsCollapsed = () => {
    const saved = read()
    return saved ? saved === "collapsed" : window.innerWidth < 1280
}

const item = "flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm transition"
const idle = "text-muted hover:bg-subtle hover:text-fg"
const current = "bg-primary/10 font-semibold text-link shadow-[inset_3px_0_0_var(--primary)]"

// The fixed width keeps the layout steady if the icon font has not loaded.
const Icon = ({ name }) => (
    <span aria-hidden className="material-symbols-outlined w-5 shrink-0 overflow-hidden text-[20px]">{name}</span>
)

// Collapsed, only icons show; the words stay for screen readers and as a tooltip.
const Menu = ({ collapsed, pathname, user, onNavigate, onLogout }) => {
    const words = collapsed ? "sr-only" : "min-w-0 truncate"
    const link = ({ to, label, icon, matches }) => {
        const active = matches(pathname)
        return (
            <li key={to}>
                <Link to={to} onClick={onNavigate} title={collapsed ? label : undefined} aria-current={active ? "page" : undefined} className={`${item} ${active ? current : idle}`}>
                    <Icon name={icon} />
                    <span className={words}>{label}</span>
                </Link>
            </li>
        )
    }

    return (
        <>
            <nav aria-label="Main" className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
                {GROUPS.map((group) => (
                    <div key={group.label}>
                        <p className={collapsed ? "sr-only" : "px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted"}>{group.label}</p>
                        <ul className="space-y-0.5">{group.items.map(link)}</ul>
                    </div>
                ))}
            </nav>

            <div className={`flex items-center gap-1 border-t border-line p-3 ${collapsed ? "flex-col" : ""}`}>
                <Link
                    to="/account"
                    onClick={onNavigate}
                    aria-label="Account"
                    title={user?.username ? `Account: ${user.username}` : "Account"}
                    aria-current={pathname.startsWith("/account") ? "page" : undefined}
                    className={`flex min-w-0 items-center gap-2 rounded-lg p-1.5 text-sm hover:bg-subtle ${collapsed ? "" : "flex-1"}`}
                >
                    <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold uppercase text-white">
                        {user?.username?.[0] ?? "?"}
                    </span>
                    {!collapsed && <span className="min-w-0 truncate font-medium">{user?.username}</span>}
                </Link>
                <ThemeToggle className="h-9 w-9 rounded-lg hover:bg-subtle" />
                <button type="button" onClick={onLogout} aria-label="Logout" title="Logout" className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-danger">
                    <Icon name="logout" />
                </button>
            </div>
        </>
    )
}

const iconButton = "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line-strong bg-card text-fg-soft hover:text-fg"

const AppLayout = ({ children }) => {
    const { user, handleLogout } = useAuth()
    const { pathname } = useLocation()
    const [collapsed, setCollapsed] = useState(startsCollapsed)
    const [drawerOpen, setDrawerOpen] = useState(false)
    const drawer = useRef(null)

    // A modal dialog keeps the keyboard inside it and closes on Escape by itself.
    useEffect(() => {
        const dialog = drawer.current
        if (drawerOpen && !dialog.open) dialog.showModal()
        if (!drawerOpen && dialog.open) dialog.close()
    }, [drawerOpen])

    // The drawer has no place once the window is wide enough for the sidebar.
    useEffect(() => {
        const wide = window.matchMedia?.("(min-width: 1024px)")
        const close = (event) => event.matches && setDrawerOpen(false)
        wide?.addEventListener("change", close)
        return () => wide?.removeEventListener("change", close)
    }, [])

    const toggleSidebar = () => {
        const next = !collapsed
        try {
            localStorage.setItem(STORAGE, next ? "collapsed" : "open")
        } catch {
            // The choice then lasts until the page is reloaded.
        }
        setCollapsed(next)
    }

    const menu = { pathname, user, onLogout: handleLogout }

    return (
        <div className="flex min-h-screen bg-page text-left text-fg">
            <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white">
                Skip to content
            </a>

            <aside className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-card lg:flex ${collapsed ? "w-[4.5rem]" : "w-60"}`}>
                <div className={`flex h-16 items-center gap-2 border-b border-line px-3 ${collapsed ? "justify-center" : "justify-between"}`}>
                    {!collapsed && (
                        <Link to="/" className="min-w-0 truncate px-1 text-xl font-bold tracking-tight">
                            <Logo />
                        </Link>
                    )}
                    <button type="button" onClick={toggleSidebar} aria-label="Sidebar labels" aria-expanded={!collapsed} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} className={iconButton}>
                        <Icon name={collapsed ? "chevron_right" : "chevron_left"} />
                    </button>
                </div>
                <Menu collapsed={collapsed} {...menu} />
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-line bg-page/90 px-4 backdrop-blur-xl lg:hidden">
                    <Link to="/" className="whitespace-nowrap text-xl font-bold tracking-tight">
                        <Logo />
                    </Link>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={drawerOpen} className={iconButton}>
                            <Icon name="menu" />
                        </button>
                    </div>
                </header>

                <main id="content" key={pathname.split("/")[1]} className="page-enter mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
                    {children ?? <Outlet />}
                </main>

                <footer className="mt-12 border-t border-line px-4 py-6 text-sm text-muted sm:px-6">
                    © {new Date().getFullYear()} ATSync AI
                </footer>
            </div>

            <dialog
                ref={drawer}
                aria-label="Menu"
                onClose={() => setDrawerOpen(false)}
                // Only the backdrop is the dialog itself; everything inside is a child of it.
                onClick={(event) => event.target === event.currentTarget && setDrawerOpen(false)}
                className="m-0 h-full max-h-full w-72 max-w-[85vw] border-r border-line bg-card p-0 text-fg backdrop:bg-black/50"
            >
                <div className="flex h-full flex-col">
                    <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
                        <span className="text-xl font-bold tracking-tight"><Logo /></span>
                        <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" className={iconButton}>
                            <Icon name="close" />
                        </button>
                    </div>
                    <Menu collapsed={false} {...menu} onNavigate={() => setDrawerOpen(false)} />
                </div>
            </dialog>
        </div>
    )
}

export default AppLayout

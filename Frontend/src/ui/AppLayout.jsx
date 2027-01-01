import { Suspense, useEffect, useRef, useState } from "react"
import { Link, Outlet, useLocation } from "react-router"
import { useAuth } from "../features/auth/hooks/useAuth"
import { listApplications } from "../features/applications/services/applications.api"
import { isDue } from "../features/applications/stages"
import Logo from "../shared/Logo"
import CommandPalette from "./CommandPalette"
import { PageSkeleton } from "./Skeleton"
import ThemeToggle from "./ThemeToggle"

const under = (to) => (path) => path.startsWith(to)

// A page appears here only once it works.
const GROUPS = [
    {
        label: "Overview",
        items: [ { to: "/dashboard", label: "Dashboard", icon: "dashboard", matches: (path) => path === "/dashboard" || path === "/" } ]
    },
    {
        label: "Apply",
        items: [
            { to: "/analyze", label: "Resume analysis", icon: "troubleshoot", matches: under("/analyze") },
            { to: "/jobs", label: "Jobs", icon: "travel_explore", matches: under("/jobs") },
            { to: "/applications", label: "Applications", icon: "work", matches: under("/applications") }
        ]
    },
    {
        label: "Prepare",
        items: [
            { to: "/skills", label: "Skills", icon: "psychology", matches: under("/skills") },
            { to: "/practice", label: "Interview practice", icon: "record_voice_over", matches: under("/practice") },
            { to: "/copilot", label: "Copilot", icon: "forum", matches: under("/copilot") }
        ]
    },
    {
        label: "Library",
        items: [
            { to: "/resumes", label: "My resumes", icon: "folder_shared", matches: under("/resumes") },
            { to: "/reports", label: "Reports", icon: "description", matches: (path) => path.startsWith("/reports") || path.startsWith("/interview") },
            { to: "/portfolio", label: "Portfolio", icon: "collections_bookmark", matches: under("/portfolio") }
        ]
    }
]

const PAGES = GROUPS.flatMap((group) => group.items)

// Where you are, without repeating the page's own title.
const Crumbs = ({ pathname }) => {
    const group = GROUPS.find((g) => g.items.some((entry) => entry.matches(pathname)))
    const page = group?.items.find((entry) => entry.matches(pathname))
    const detail = page && pathname !== page.to

    return (
        <nav aria-label="Breadcrumb" className="min-w-0 truncate text-sm text-muted">
            {detail ? (
                <>
                    <Link to={page.to} className="hover:text-fg hover:underline">{page.label}</Link>
                    <span aria-hidden className="mx-2">/</span>
                    <span className="text-fg">{pathname.startsWith("/interview") ? "Report" : "Session"}</span>
                </>
            ) : (
                <span>{group?.label ?? "Settings"}</span>
            )}
        </nav>
    )
}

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

const item = "group relative flex items-center gap-2.5 rounded-lg border p-1 text-sm transition-colors"
const idle = "border-transparent text-fg-soft hover:bg-subtle hover:text-fg"
// The open page is lifted off the rail, with its icon filled in.
const current = "border-line bg-card font-semibold text-fg shadow-sm"

// The fixed width keeps the layout steady if the icon font has not loaded.
const Icon = ({ name }) => (
    <span aria-hidden className="material-symbols-outlined w-5 shrink-0 overflow-hidden !text-[20px]">{name}</span>
)
const tile = (active) => `flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${active ? "bg-primary text-on-primary" : "text-muted group-hover:text-fg"}`

// Collapsed, only icons show; the words stay for screen readers and as a tooltip.
const Menu = ({ collapsed, pathname, user, due, onNavigate, onLogout }) => {
    const words = collapsed ? "sr-only" : "min-w-0 truncate"
    const link = ({ to, label, icon, matches }) => {
        const active = matches(pathname)
        const waiting = to === "/applications" ? due : 0
        return (
            <li key={to}>
                <Link to={to} onClick={onNavigate} title={collapsed ? label : undefined} aria-current={active ? "page" : undefined} className={`${item} ${collapsed ? "justify-center" : ""} ${active ? current : idle}`}>
                    <span className={tile(active)}><Icon name={icon} /></span>
                    <span className={words}>{label}</span>
                    {waiting > 0 && (
                        <span title={`${waiting} follow-up${waiting === 1 ? "" : "s"} due`} className={`rounded-md bg-warning/15 text-xs font-semibold text-warning ${collapsed ? "absolute -right-1 -top-1 px-1" : "ml-auto mr-1 px-1.5 py-0.5"}`}>
                            {waiting}<span className="sr-only"> due</span>
                        </span>
                    )}
                </Link>
            </li>
        )
    }

    return (
        <>
            <nav aria-label="Main" className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-3">
                {GROUPS.map((group, index) => (
                    <div key={group.label} className={index ? "mt-3 border-t border-line pt-3" : ""}>
                        <p className={collapsed || group.items.length === 1 ? "sr-only" : "px-2 pb-1.5 text-xs font-medium text-muted"}>{group.label}</p>
                        <ul className="space-y-0.5">{group.items.map(link)}</ul>
                    </div>
                ))}
            </nav>

            <div className="p-3">
                <div className={`flex items-center gap-1 rounded-xl border border-line bg-card p-1.5 ${collapsed ? "flex-col" : ""}`}>
                    <Link
                        to="/account"
                        onClick={onNavigate}
                        aria-label="Account"
                        title={user?.username ? `Account: ${user.username}` : "Account"}
                        aria-current={pathname.startsWith("/account") ? "page" : undefined}
                        className={`flex min-w-0 items-center gap-2.5 rounded-lg p-1 text-sm hover:bg-subtle ${collapsed ? "" : "flex-1"}`}
                    >
                        <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold uppercase text-on-primary">
                            {user?.username?.[0] ?? "?"}
                        </span>
                        {!collapsed && (
                            <span className="min-w-0">
                                <span className="block truncate font-semibold leading-tight">{user?.username}</span>
                                <span className="block truncate text-xs text-muted">{user?.email}</span>
                            </span>
                        )}
                    </Link>
                    <button type="button" onClick={onLogout} aria-label="Logout" title="Logout" className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-danger">
                        <Icon name="logout" />
                    </button>
                </div>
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
    const [searching, setSearching] = useState(false)
    const [due, setDue] = useState(0)

    // Follow-ups waiting, checked again on each move between pages. Without it there is just no badge.
    useEffect(() => {
        listApplications()
            .then(({ applications }) => setDue(applications.filter(isDue).length))
            .catch((error) => console.log(error))
    }, [pathname])

    useEffect(() => {
        const open = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault()
                setSearching(true)
            }
        }
        window.addEventListener("keydown", open)
        return () => window.removeEventListener("keydown", open)
    }, [])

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

    const menu = { pathname, user, due, onLogout: handleLogout }

    return (
        <div className="flex min-h-screen bg-page text-left text-fg">
            <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
                Skip to content
            </a>

            <aside className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-subtle/50 lg:flex ${collapsed ? "w-[4.5rem]" : "w-60"}`}>
                <div className={`flex h-16 shrink-0 items-center gap-2 border-b border-line px-3 ${collapsed ? "justify-center" : "justify-between"}`}>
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
                <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-line bg-page/95 px-4 sm:px-8">
                    <Link to="/" className="whitespace-nowrap text-xl font-bold tracking-tight lg:hidden">
                        <Logo />
                    </Link>
                    <div className="hidden min-w-0 lg:block"><Crumbs pathname={pathname} /></div>
                    <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setSearching(true)} aria-label="Search or jump to" aria-keyshortcuts="Control+K Meta+K" className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-line-strong bg-card px-2.5 text-sm text-muted hover:text-fg sm:w-64">
                            <Icon name="search" />
                            <span className="hidden flex-1 text-left sm:block">Search</span>
                            <kbd className="hidden rounded border border-line px-1.5 font-sans text-xs sm:block">Ctrl K</kbd>
                        </button>
                        <ThemeToggle />
                        <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={drawerOpen} className={`lg:hidden ${iconButton}`}>
                            <Icon name="menu" />
                        </button>
                    </div>
                </header>

                <main id="content" key={pathname.split("/")[1]} className="page-enter mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-10">
                    {children ?? <Suspense fallback={<PageSkeleton label="Loading page" />}><Outlet /></Suspense>}
                </main>

                <footer className="mx-auto mt-10 w-full max-w-6xl px-4 py-6 text-xs text-muted sm:px-8">
                    © {new Date().getFullYear()} ATSync AI
                </footer>
            </div>

            {searching && <CommandPalette pages={PAGES} onClose={() => setSearching(false)} />}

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

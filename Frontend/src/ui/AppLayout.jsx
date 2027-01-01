import { Suspense, useEffect, useRef, useState } from "react"
import { Link, Outlet, useLocation } from "react-router"
import {
    Briefcase,
    Compass,
    FileSearch,
    FileText,
    FolderGit2,
    FolderOpen,
    LayoutDashboard,
    LogOut,
    Menu as MenuIcon,
    MessageSquareText,
    Mic,
    PanelLeftClose,
    PanelLeftOpen,
    Search,
    Sparkles,
    X,
} from "lucide-react"
import { useAuth } from "../features/auth/hooks/useAuth"
import { listApplications } from "../features/applications/services/applications.api"
import { isDue } from "../features/applications/stages"
import Logo from "../shared/Logo"
import CommandPalette from "./CommandPalette"
import { PageSkeleton } from "./Skeleton"
import { kbd } from "./styles"
import ThemeToggle from "./ThemeToggle"

const under = (to) => (path) => path.startsWith(to)

const GROUPS = [
    {
        label: "Overview",
        items: [
            { to: "/dashboard", label: "Dashboard", Icon: LayoutDashboard, matches: (path) => path === "/dashboard" || path === "/" },
        ],
    },
    {
        label: "Apply",
        items: [
            { to: "/analyze", label: "Resume analysis", Icon: FileSearch, matches: under("/analyze") },
            { to: "/jobs", label: "Jobs", Icon: Compass, matches: under("/jobs") },
            { to: "/applications", label: "Applications", Icon: Briefcase, matches: under("/applications") },
        ],
    },
    {
        label: "Prepare",
        items: [
            { to: "/skills", label: "Skills", Icon: Sparkles, matches: under("/skills") },
            { to: "/practice", label: "Interview practice", Icon: Mic, matches: under("/practice") },
            { to: "/copilot", label: "Copilot", Icon: MessageSquareText, matches: under("/copilot") },
        ],
    },
    {
        label: "Library",
        items: [
            { to: "/resumes", label: "My resumes", Icon: FolderOpen, matches: under("/resumes") },
            { to: "/reports", label: "Reports", Icon: FileText, matches: (path) => path.startsWith("/reports") || path.startsWith("/interview") },
            { to: "/portfolio", label: "Portfolio", Icon: FolderGit2, matches: under("/portfolio") },
        ],
    },
]

const PAGES = GROUPS.flatMap((group) => group.items)

const Crumbs = ({ pathname }) => {
    const group = GROUPS.find((g) => g.items.some((entry) => entry.matches(pathname)))
    const page = group?.items.find((entry) => entry.matches(pathname))
    const detail = page && pathname !== page.to

    return (
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 truncate font-mono text-[11px] uppercase tracking-[0.09em] text-muted">
            {detail ? (
                <>
                    <Link to={page.to} className="min-h-6 content-center truncate transition-colors hover:text-fg">
                        {page.label}
                    </Link>
                    <span aria-hidden="true" className="text-line-strong">/</span>
                    <span className="truncate font-medium text-fg">
                        {pathname.startsWith("/interview")
                            ? "Report"
                            : pathname.startsWith("/copilot")
                                ? "Conversation"
                                : "Session"}
                    </span>
                </>
            ) : (
                <>
                    <span>{group?.label ?? "Settings"}</span>
                    {page && page.label !== group?.label && (
                        <>
                            <span aria-hidden="true" className="text-line-strong">/</span>
                            <span className="truncate text-fg">{page.label}</span>
                        </>
                    )}
                </>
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

const startsCollapsed = () => {
    const saved = read()
    return saved ? saved === "collapsed" : window.innerWidth < 1280
}

const Menu = ({ collapsed, pathname, user, due, onNavigate, onLogout }) => {
    const link = (item) => {
        const { to, label, matches } = item
        const NavIcon = item.Icon
        const active = matches(pathname)
        const waiting = to === "/applications" ? due : 0
        return (
            <li key={to}>
                <Link
                    to={to}
                    onClick={onNavigate}
                    title={collapsed ? label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-2.5 rounded-md border px-2.5 py-2 text-[13.5px] transition-colors ${
                        collapsed ? "justify-center px-0" : ""
                    } ${
                        active
                            ? "border-line bg-card font-medium text-fg shadow-[0_1px_2px_rgba(20,20,19,0.04)]"
                            : "border-transparent text-fg-soft hover:bg-card/55 hover:text-fg"
                    }`}
                >
                    {active && (
                        <span
                            aria-hidden="true"
                            className="absolute inset-y-1.5 left-0 w-[2.5px] rounded-r bg-primary"
                        />
                    )}
                    <NavIcon
                        className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                            active ? "text-link" : "text-muted group-hover:text-fg"
                        }`}
                        strokeWidth={active ? 2 : 1.7}
                        aria-hidden="true"
                    />
                    <span className={collapsed ? "sr-only" : "min-w-0 truncate"}>{label}</span>
                    {waiting > 0 && (
                        <span
                            title={`${waiting} follow-up${waiting === 1 ? "" : "s"} due`}
                            className={`rounded-[3px] bg-warning-soft font-mono text-[10px] font-semibold text-warning ${
                                collapsed
                                    ? "absolute -right-0.5 -top-0.5 px-1 leading-4"
                                    : "ml-auto px-1.5 py-0.5"
                            }`}
                        >
                            {waiting}
                            <span className="sr-only"> due</span>
                        </span>
                    )}
                </Link>
            </li>
        )
    }

    return (
        <>
            <nav aria-label="Main" className="studio-scroll min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
                {GROUPS.map((group, index) => (
                    <div key={group.label} className={index ? "mt-4 border-t border-line/80 pt-3.5" : ""}>
                        <p
                            className={
                                collapsed || group.items.length === 1
                                    ? "sr-only"
                                    : "px-2.5 pb-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted"
                            }
                        >
                            {group.label}
                        </p>
                        <ul className="space-y-0.5">{group.items.map(link)}</ul>
                    </div>
                ))}
            </nav>

            <div className="border-t border-line p-2.5">
                <div className={`flex items-center gap-1 rounded-md border border-line bg-card/85 p-1 ${collapsed ? "flex-col" : ""}`}>
                    <Link
                        to="/account"
                        onClick={onNavigate}
                        aria-label="Account"
                        title={user?.username ? `Account: ${user.username}` : "Account"}
                        aria-current={pathname.startsWith("/account") ? "page" : undefined}
                        className={`flex min-w-0 items-center gap-2.5 rounded-[5px] p-1 text-sm transition-colors hover:bg-subtle ${
                            collapsed ? "" : "flex-1"
                        }`}
                    >
                        <span
                            aria-hidden="true"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-primary font-mono text-xs font-semibold uppercase text-on-primary"
                        >
                            {user?.username?.[0] ?? "?"}
                        </span>
                        {!collapsed && (
                            <span className="min-w-0">
                                <span className="block truncate text-[13px] font-medium leading-tight text-fg">
                                    {user?.username}
                                </span>
                                <span className="block truncate font-mono text-[10px] text-muted">
                                    {user?.email}
                                </span>
                            </span>
                        )}
                    </Link>
                    <button
                        type="button"
                        onClick={onLogout}
                        aria-label="Logout"
                        title="Logout"
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-muted transition-colors hover:bg-danger-soft hover:text-danger"
                    >
                        <LogOut className="h-[15px] w-[15px]" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                </div>
            </div>
        </>
    )
}

const iconBtn =
    "flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line-strong bg-card text-fg-soft transition-colors hover:bg-subtle hover:text-fg"

const AppLayout = ({ children }) => {
    const { user, handleLogout } = useAuth()
    const { pathname } = useLocation()
    const [collapsed, setCollapsed] = useState(startsCollapsed)
    const [drawerOpen, setDrawerOpen] = useState(false)
    const drawer = useRef(null)
    const [searching, setSearching] = useState(false)
    const [due, setDue] = useState(0)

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

    useEffect(() => {
        const dialog = drawer.current
        if (drawerOpen && !dialog.open) dialog.showModal()
        if (!drawerOpen && dialog.open) dialog.close()
    }, [drawerOpen])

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
            // Persists until reload.
        }
        setCollapsed(next)
    }

    const menu = { pathname, user, due, onLogout: handleLogout }

    return (
        <div className="flex min-h-screen bg-page text-left text-fg">
            <a
                href="#content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
            >
                Skip to content
            </a>

            <aside
                className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-rail transition-[width] duration-200 lg:flex ${
                    collapsed ? "w-[4.5rem]" : "w-60"
                }`}
            >
                <div
                    className={`flex h-14 shrink-0 items-center gap-2 border-b border-line px-3 ${
                        collapsed ? "justify-center" : "justify-between"
                    }`}
                >
                    {!collapsed && (
                        <Link to="/" className="min-w-0 truncate px-1 text-base tracking-tight">
                            <Logo />
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        aria-label="Sidebar labels"
                        aria-expanded={!collapsed}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-card hover:text-fg"
                    >
                        {collapsed ? (
                            <PanelLeftOpen className="h-[16px] w-[16px]" strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                            <PanelLeftClose className="h-[16px] w-[16px]" strokeWidth={1.75} aria-hidden="true" />
                        )}
                    </button>
                </div>
                <Menu collapsed={collapsed} {...menu} />
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-line bg-page/90 px-4 backdrop-blur-md sm:px-8">
                    <Link to="/" className="whitespace-nowrap text-base tracking-tight lg:hidden">
                        <Logo />
                    </Link>
                    <div className="hidden min-w-0 lg:block">
                        <Crumbs pathname={pathname} />
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSearching(true)}
                            aria-label="Search or jump to"
                            aria-keyshortcuts="Control+K Meta+K"
                            className="flex h-9 cursor-pointer items-center gap-2 rounded-md border border-line-strong bg-card px-2.5 text-sm text-muted transition-colors hover:border-fg-soft/50 hover:text-fg sm:w-64"
                        >
                            <Search className="h-[15px] w-[15px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            <span className="hidden flex-1 text-left text-[13px] sm:block">Jump to…</span>
                            <span className={`${kbd} max-sm:!hidden`}>Ctrl K</span>
                        </button>
                        <ThemeToggle />
                        <button
                            type="button"
                            onClick={() => setDrawerOpen(true)}
                            aria-label="Open menu"
                            aria-haspopup="dialog"
                            aria-expanded={drawerOpen}
                            className={`lg:hidden ${iconBtn}`}
                        >
                            <MenuIcon className="h-[17px] w-[17px]" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                    </div>
                </header>

                <main
                    id="content"
                    key={pathname.split("/")[1]}
                    className="page-enter mx-auto w-full max-w-[76rem] flex-1 px-4 py-6 sm:px-8 sm:py-8"
                >
                    {children ?? (
                        <Suspense fallback={<PageSkeleton label="Loading page" />}>
                            <Outlet />
                        </Suspense>
                    )}
                </main>

                <footer className="mx-auto mt-8 flex w-full max-w-[76rem] items-center justify-between border-t border-line/70 px-4 py-5 font-mono text-[11px] text-muted sm:px-8">
                    <span>© {new Date().getFullYear()} ATSync AI</span>
                    <span className="hidden sm:inline">Career Proof Workspace</span>
                </footer>
            </div>

            {searching && <CommandPalette pages={PAGES} onClose={() => setSearching(false)} />}

            <dialog
                ref={drawer}
                aria-label="Menu"
                onClose={() => setDrawerOpen(false)}
                onClick={(event) => event.target === event.currentTarget && setDrawerOpen(false)}
                className="m-0 h-full max-h-full w-72 max-w-[85vw] border-r border-line-strong bg-rail p-0 text-fg float-shadow backdrop:bg-[#0e0e0c]/55"
            >
                <div className="flex h-full flex-col">
                    <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
                        <span className="text-base tracking-tight"><Logo /></span>
                        <button
                            type="button"
                            onClick={() => setDrawerOpen(false)}
                            aria-label="Close menu"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-card hover:text-fg"
                        >
                            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                    </div>
                    <Menu collapsed={false} {...menu} onNavigate={() => setDrawerOpen(false)} />
                </div>
            </dialog>
        </div>
    )
}

export default AppLayout

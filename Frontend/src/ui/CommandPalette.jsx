import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"
import { CornerDownLeft, FileText, Search, User } from "lucide-react"
import { getAllInterviewReports } from "../features/interview/services/interview.api"
import { kbd } from "./styles"

/** Jump to any page or saved analysis report with the keyboard. */
const CommandPalette = ({ pages, onClose }) => {
    const ref = useRef(null)
    const navigate = useNavigate()
    const [query, setQuery] = useState("")
    const [at, setAt] = useState(0)
    const [reports, setReports] = useState([])

    useEffect(() => {
        const dialog = ref.current
        if (!dialog.open) dialog.showModal?.()
        getAllInterviewReports()
            .then((data) => setReports(data?.interviewReports ?? []))
            .catch((error) => console.log(error))
        return () => dialog.close?.()
    }, [])

    const items = [
        ...pages.map((page) => ({ ...page, kind: "Page" })),
        { to: "/account", label: "Account and theme", Icon: User, kind: "Settings" },
        ...reports.map((report) => ({
            to: `/interview/${report._id}`,
            label: report.title || "Untitled",
            Icon: FileText,
            kind: `Report`,
            meta: `${report.matchScore || 0}%`,
        })),
    ]
    const wanted = query.trim().toLowerCase()
    const found = items
        .filter((item) => item.label.toLowerCase().includes(wanted) || item.kind.toLowerCase().includes(wanted))
        .slice(0, 12)
    const active = Math.min(at, Math.max(found.length - 1, 0))

    const go = (item) => {
        onClose()
        navigate(item.to)
    }

    const keys = (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault()
            const step = event.key === "ArrowDown" ? 1 : -1
            setAt((active + step + found.length) % (found.length || 1))
        }
        if (event.key === "Enter" && found[active]) {
            event.preventDefault()
            go(found[active])
        }
    }

    return (
        <dialog
            ref={ref}
            aria-label="Search"
            onCancel={(event) => { event.preventDefault(); onClose() }}
            onClick={(event) => event.target === event.currentTarget && onClose()}
            className="mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-lg border border-line-strong bg-elevated p-0 text-fg float-shadow backdrop:bg-[#0e0e0c]/55 backdrop:backdrop-blur-[2px]"
        >
            <div className="flex items-center gap-3 border-b border-line px-4">
                <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.75} aria-hidden="true" />
                <input
                    autoFocus
                    role="combobox"
                    aria-expanded="true"
                    aria-controls="palette-list"
                    aria-activedescendant={found[active] ? `palette-${active}` : undefined}
                    aria-label="Search pages and reports"
                    placeholder="Jump to a page, tool or report..."
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setAt(0) }}
                    onKeyDown={keys}
                    className="w-full bg-transparent py-3.5 text-sm text-fg placeholder:text-muted outline-none focus-visible:outline-none"
                />
                <span className={kbd}>ESC</span>
            </div>

            <ul id="palette-list" role="listbox" aria-label="Results" className="studio-scroll max-h-[50vh] overflow-y-auto p-1.5">
                {found.map((item, index) => {
                    const ItemIcon = item.Icon ?? FileText
                    const isActive = index === active
                    return (
                        <li
                            key={item.to}
                            id={`palette-${index}`}
                            role="option"
                            aria-selected={isActive}
                            onMouseMove={() => setAt(index)}
                            onClick={() => go(item)}
                            className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                                isActive ? "bg-accent-soft text-fg" : "text-fg-soft"
                            }`}
                        >
                            <ItemIcon
                                className={`h-4 w-4 shrink-0 ${isActive ? "text-link" : "text-muted"}`}
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
                            {item.meta && (
                                <span className="shrink-0 font-mono text-xs text-link">{item.meta}</span>
                            )}
                            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                                {item.kind}
                            </span>
                            {isActive && (
                                <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                            )}
                        </li>
                    )
                })}
            </ul>

            {found.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-muted">Nothing matches that search.</p>
            )}

            <div className="hidden items-center justify-between border-t border-line bg-subtle/40 px-4 py-2 font-mono text-[10px] text-muted sm:flex">
                <span>Use ↑↓ to move · Enter to open</span>
                <span>ATSync Command</span>
            </div>
        </dialog>
    )
}

export default CommandPalette

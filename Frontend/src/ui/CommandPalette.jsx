import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"
import { getAllInterviewReports } from "../features/interview/services/interview.api"

/** Jump to a page, an action or one of your reports by typing part of its name. */
const CommandPalette = ({ pages, onClose }) => {
    const ref = useRef(null)
    const navigate = useNavigate()
    const [query, setQuery] = useState("")
    const [at, setAt] = useState(0)
    const [reports, setReports] = useState([])

    useEffect(() => {
        const dialog = ref.current
        if (!dialog.open) dialog.showModal?.()
        // Without the list, pages and actions can still be searched.
        getAllInterviewReports().then((data) => setReports(data?.interviewReports ?? [])).catch((error) => console.log(error))
        return () => dialog.close?.()
    }, [])

    const items = [
        ...pages.map((page) => ({ ...page, kind: "Page" })),
        { to: "/account", label: "Account and theme", icon: "person", kind: "Page" },
        ...reports.map((report) => ({ to: `/interview/${report._id}`, label: report.title || "Untitled", icon: "description", kind: `Report, ${report.matchScore || 0}%` }))
    ]
    const wanted = query.trim().toLowerCase()
    const found = items.filter((item) => item.label.toLowerCase().includes(wanted)).slice(0, 12)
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
            className="mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-xl border border-line-strong bg-card p-0 text-fg shadow-xl backdrop:bg-black/50"
        >
            <input
                autoFocus
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={found[active] ? `palette-${active}` : undefined}
                aria-label="Search pages and reports"
                placeholder="Search pages and reports"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setAt(0) }}
                onKeyDown={keys}
                className="w-full border-b border-line bg-transparent px-5 py-4 text-base outline-none focus-visible:outline-none"
            />
            <ul id="palette-list" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
                {found.map((item, index) => (
                    <li
                        key={item.to}
                        id={`palette-${index}`}
                        role="option"
                        aria-selected={index === active}
                        onMouseMove={() => setAt(index)}
                        onClick={() => go(item)}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${index === active ? "bg-primary/10" : ""}`}
                    >
                        <span aria-hidden className="material-symbols-outlined w-5 overflow-hidden !text-[20px] text-muted">{item.icon}</span>
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        <span className="shrink-0 text-xs text-muted">{item.kind}</span>
                    </li>
                ))}
            </ul>
            {found.length === 0 && <p className="px-5 pb-5 text-sm text-muted">Nothing matches that.</p>}
        </dialog>
    )
}

export default CommandPalette

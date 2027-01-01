import { useState } from "react"
import { AlertTriangle, Check } from "lucide-react"
import Coverage from "../../ui/Coverage"

// Clearly marked demonstration data illustrating how ATSync traces requirements back to verbatim resume lines.
const ITEMS = [
    {
        id: "react",
        label: "React interfaces",
        importance: "required",
        met: true,
        resumeNote: "in React",
        quote: "Built the booking interface in React for a local studio serving 12,000 sessions.",
    },
    {
        id: "node",
        label: "REST APIs in Node.js",
        importance: "required",
        met: true,
        resumeNote: "the REST API in Node.js",
        quote: "Wrote the REST API in Node.js behind the scheduling calendar and payments.",
    },
    {
        id: "docker",
        label: "Docker & containers",
        importance: "required",
        met: false,
        resumeNote: null,
        quote: "No matching phrase found in the uploaded resume text.",
    },
]

const sheetBase = "rounded-lg border border-line bg-paper-sheet sheet-shadow overflow-hidden"

/** Interactive job-vs-resume proof sheet: click any requirement to trace its verbatim quote. */
const ReportPreview = ({ stacked = false }) => {
    const [selectedId, setSelectedId] = useState("react")
    const active = ITEMS.find((item) => item.id === selectedId) ?? ITEMS[0]

    return (
        <figure aria-label="Sample comparison with demonstration text" className="text-left text-fg">
            <div className={`grid items-stretch gap-3.5 ${stacked ? "" : "sm:grid-cols-[1fr_1.06fr]"}`}>
                {/* Left sheet: Job Brief */}
                <div className={sheetBase}>
                    <div className="flex items-center justify-between border-b border-line bg-subtle/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        <span>Doc 01 · Job Brief</span>
                        <span>3 req.</span>
                    </div>
                    <div className="p-4">
                        <p className="text-xs font-medium text-muted">Select a requirement to trace:</p>
                        <ul className="mt-2.5 space-y-1.5">
                            {ITEMS.map((item) => {
                                const isSel = item.id === selectedId
                                return (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedId(item.id)}
                                            aria-pressed={isSel}
                                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm transition-all ${
                                                isSel
                                                    ? item.met
                                                        ? "border-primary/40 bg-accent-soft text-fg"
                                                        : "border-danger/40 bg-danger-soft text-fg"
                                                    : "border-transparent bg-page/70 text-fg-soft hover:border-line hover:bg-page"
                                            }`}
                                        >
                                            <span className="flex min-w-0 items-center gap-2">
                                                {item.met ? (
                                                    <Check
                                                        className={`h-3.5 w-3.5 shrink-0 ${isSel ? "text-link" : "text-muted"}`}
                                                        strokeWidth={2.2}
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <AlertTriangle
                                                        className="h-3.5 w-3.5 shrink-0 text-danger"
                                                        strokeWidth={2}
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <span className="truncate font-medium">{item.label}</span>
                                            </span>
                                            <span
                                                className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] ${
                                                    item.met ? "text-link" : "text-danger"
                                                }`}
                                            >
                                                {item.met ? "shown" : "missing"}
                                            </span>
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </div>

                {/* Right sheet: Resume Proof Excerpt */}
                <div className={`${sheetBase} flex flex-col justify-between ${stacked ? "" : "sm:translate-y-4"}`}>
                    <div>
                        <div className="flex items-center justify-between border-b border-line bg-subtle/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                            <span>Doc 02 · Resume Text</span>
                            <span className="text-link">Verified</span>
                        </div>
                        <div className="space-y-2.5 p-4 text-[13.5px] leading-[1.68] text-fg-soft">
                            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                                Experience excerpt
                            </p>
                            <p>
                                Built the booking interface{" "}
                                <span
                                    className={`marked mark-draw ${
                                        selectedId === "react"
                                            ? "marked-active font-medium text-fg"
                                            : "opacity-65"
                                    }`}
                                    style={{ animationDelay: "0.25s" }}
                                >
                                    in React
                                </span>{" "}
                                for a local studio. Wrote{" "}
                                <span
                                    className={`marked mark-draw ${
                                        selectedId === "node"
                                            ? "marked-active font-medium text-fg"
                                            : "opacity-65"
                                    }`}
                                    style={{ animationDelay: "0.65s" }}
                                >
                                    the REST API in Node.js
                                </span>{" "}
                                behind it.
                            </p>
                        </div>
                    </div>

                    <div
                        className={`border-t px-4 py-3 text-xs ${
                            active.met
                                ? "border-line bg-accent-soft/60 text-fg-soft"
                                : "border-danger/25 bg-danger-soft/80 text-danger"
                        }`}
                    >
                        <p className="font-mono text-[10px] uppercase tracking-[0.1em] opacity-80">
                            {active.met ? "Quoted evidence" : "Red-pen margin note"}
                        </p>
                        <p className="mt-1 font-medium leading-snug text-fg">
                            {active.met ? `“${active.quote}”` : active.quote}
                        </p>
                    </div>
                </div>
            </div>

            <figcaption className={`mt-5 ${stacked ? "" : "sm:mt-8"}`}>
                <div className="mb-2 flex items-baseline justify-between gap-3 text-xs">
                    <span className="font-medium text-fg">
                        <span className="font-mono font-semibold text-link">2 / 3</span> requirements shown in text
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                        Sample preview
                    </span>
                </div>
                <Coverage requirements={ITEMS} className="h-2.5" />
            </figcaption>
        </figure>
    )
}

export default ReportPreview

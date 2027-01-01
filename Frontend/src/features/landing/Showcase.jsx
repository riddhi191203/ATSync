import { useState } from "react"
import { AnimatePresence, motion as Motion } from "framer-motion"
import { ArrowUpRight, CheckCircle2, FileSearch, Layers, Sparkles } from "lucide-react"
import { EASE_ARCHITECT } from "../../ui/motion"
import Coverage from "../../ui/Coverage"

const TABS = [
    {
        id: "analysis",
        index: "01",
        label: "Resume analysis",
        summary: "Every requirement checked against your actual text — with verbatim quotes and a published scoring breakdown.",
        Icon: FileSearch,
    },
    {
        id: "pipeline",
        index: "02",
        label: "Application pipeline",
        summary: "Track every role from saved draft to offer with stages, notes, follow-up alerts and stage history.",
        Icon: Layers,
    },
    {
        id: "skills",
        index: "03",
        label: "Skills & gaps",
        summary: "Separate what you have already proven from what target roles repeatedly ask for that your resume omits.",
        Icon: Sparkles,
    },
]

const AnalysisMock = () => (
    <div className="grid gap-5 p-5 sm:grid-cols-[0.85fr_1.15fr] sm:p-7">
        <div className="flex flex-col justify-between border-b border-line pb-5 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6">
            <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Match Report · Demonstration
                </p>
                <p className="mt-2 font-display text-[4.25rem] leading-none text-fg">
                    74<span className="text-3xl text-muted">%</span>
                </p>
                <p className="mt-2 text-xs font-medium text-warning">Good alignment · 2 gaps to address</p>
                <div className="mt-4">
                    <Coverage
                        requirements={[
                            { name: "React", met: true },
                            { name: "TypeScript", met: true },
                            { name: "REST APIs", met: true },
                            { name: "Testing", met: true },
                            { name: "Docker", met: false },
                            { name: "AWS", met: false },
                        ]}
                        className="h-3"
                        showLegend
                    />
                </div>
            </div>
            <div className="mt-6 space-y-2 border-t border-line pt-4 font-mono text-[11px]">
                <div className="flex justify-between">
                    <span className="text-muted">Required skills</span>
                    <span className="text-fg">48.0 / 65</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted">Preferred skills</span>
                    <span className="text-fg">12.0 / 20</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted">Resume basics</span>
                    <span className="text-fg">14.0 / 15</span>
                </div>
            </div>
        </div>

        <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Evidence ledger
            </p>
            {[
                { name: "React & TypeScript", status: "proven", note: "“Built accessible dashboards in React and TypeScript.”" },
                { name: "REST API integration", status: "proven", note: "“Designed pagination and error recovery over Node.js REST APIs.”" },
                { name: "Docker containers", status: "missing", note: "Asked for in job description · not found in resume." },
                { name: "AWS deployment", status: "missing", note: "Preferred qualification · not found in resume." },
            ].map((row) => (
                <div
                    key={row.name}
                    className={`rounded-md border px-3.5 py-2.5 text-sm ${
                        row.status === "proven"
                            ? "border-line bg-page/70"
                            : "border-danger/30 bg-danger-soft/60"
                    }`}
                >
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-fg">{row.name}</span>
                        <span
                            className={`font-mono text-[10px] uppercase tracking-[0.1em] ${
                                row.status === "proven" ? "text-link" : "text-danger"
                            }`}
                        >
                            {row.status}
                        </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-fg-soft">{row.note}</p>
                </div>
            ))}
        </div>
    </div>
)

const PipelineMock = () => {
    const columns = [
        {
            stage: "Applied",
            color: "bg-fg-soft/70",
            items: [
                { role: "Frontend Engineer", company: "Sample Studio A", note: "Follow up Fri" },
                { role: "Product Developer", company: "Sample Studio B", note: "v2 resume sent" },
            ],
        },
        {
            stage: "Interview",
            color: "bg-warning",
            items: [
                { role: "UI Systems Engineer", company: "Sample Lab C", note: "Tech screen booked" },
            ],
        },
        {
            stage: "Offer",
            color: "bg-primary",
            items: [
                { role: "React Developer", company: "Sample Co. D", note: "Reviewing terms" },
            ],
        },
    ]

    return (
        <div className="p-5 sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Pipeline view · Demonstration data
                </p>
                <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
                    <span className="rounded border border-line bg-page px-2 py-0.5 text-fg">Board</span>
                    <span className="px-2 py-0.5">Table</span>
                    <span className="px-2 py-0.5">List</span>
                </div>
            </div>
            <div className="mb-5 flex h-2 gap-[2px] rounded-[2px] bg-subtle p-[2px]">
                <span className="h-full flex-[2] rounded-[1px] bg-fg-soft/70" />
                <span className="h-full flex-1 rounded-[1px] bg-warning" />
                <span className="h-full flex-1 rounded-[1px] bg-primary" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
                {columns.map((col) => (
                    <div key={col.stage} className="rounded-md border border-line bg-page/80 p-3">
                        <div className="mb-2.5 flex items-center justify-between">
                            <span className="flex items-center gap-2 text-xs font-semibold text-fg">
                                <span className={`h-2 w-2 rounded-[1px] ${col.color}`} />
                                {col.stage}
                            </span>
                            <span className="font-mono text-[11px] text-muted">{col.items.length}</span>
                        </div>
                        <div className="space-y-2">
                            {col.items.map((card) => (
                                <div key={card.role} className="rounded border border-line bg-paper-sheet p-3">
                                    <p className="text-sm font-medium text-fg">{card.role}</p>
                                    <p className="text-xs text-muted">{card.company}</p>
                                    <p className="mt-2 font-mono text-[10px] text-link">{card.note}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

const SkillsMock = () => {
    const mine = [
        { name: "React", level: 3, label: "Advanced" },
        { name: "TypeScript", level: 3, label: "Advanced" },
        { name: "Node.js", level: 2, label: "Intermediate" },
        { name: "CSS Systems", level: 2, label: "Intermediate" },
    ]
    const gaps = [
        { name: "Docker", width: "100%", count: "3 reports" },
        { name: "GraphQL", width: "66%", count: "2 reports" },
        { name: "AWS", width: "33%", count: "1 report" },
    ]

    return (
        <div className="grid gap-6 p-5 sm:grid-cols-[1.2fr_0.8fr] sm:p-7">
            <div>
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Proven skills · Demonstration
                </p>
                <div className="divide-y divide-line border-y border-line">
                    {mine.map((skill) => (
                        <div key={skill.name} className="flex items-center justify-between gap-4 py-3 text-sm">
                            <span className="flex items-center gap-2 font-medium text-fg">
                                <CheckCircle2 className="h-3.5 w-3.5 text-link" aria-hidden="true" />
                                {skill.name}
                            </span>
                            <div className="flex items-center gap-3">
                                <span className="flex gap-1" aria-hidden="true">
                                    {[1, 2, 3].map((n) => (
                                        <span
                                            key={n}
                                            className={`h-2.5 w-5 rounded-[2px] ${
                                                n <= skill.level ? "bg-primary" : "bg-line"
                                            }`}
                                        />
                                    ))}
                                </span>
                                <span className="w-20 text-right font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                                    {skill.label}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div>
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Recurring gaps
                </p>
                <div className="space-y-4 rounded-md border border-line bg-page/70 p-4">
                    {gaps.map((gap) => (
                        <div key={gap.name}>
                            <div className="mb-1.5 flex items-baseline justify-between text-xs">
                                <span className="font-medium text-fg">{gap.name}</span>
                                <span className="font-mono text-[10px] text-danger">{gap.count}</span>
                            </div>
                            <div className="h-2 rounded-[2px] bg-subtle">
                                <div className="hatched h-2 rounded-[2px]" style={{ width: gap.width }} />
                            </div>
                        </div>
                    ))}
                    <p className="border-t border-line pt-3 text-xs text-muted">
                        Aggregated directly from the reports stored in your account.
                    </p>
                </div>
            </div>
        </div>
    )
}

/** Interactive Monograph showcase using live, theme-aware React UI previews with demonstration data. */
const Showcase = () => {
    const [activeId, setActiveId] = useState("analysis")
    const current = TABS.find((t) => t.id === activeId) ?? TABS[0]

    return (
        <div className="mt-10">
            <div
                role="tablist"
                aria-label="Workspace modules"
                className="grid border-y border-line md:grid-cols-3 md:divide-x md:divide-line"
            >
                {TABS.map((tab) => {
                    const selected = tab.id === activeId
                    const TabIcon = tab.Icon
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => setActiveId(tab.id)}
                            className={`relative cursor-pointer px-4 py-5 text-left transition-colors sm:px-6 ${
                                selected ? "bg-card" : "hover:bg-subtle/50"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[11px] font-medium text-muted">
                                    {tab.index}
                                </span>
                                <TabIcon
                                    className={`h-4 w-4 ${selected ? "text-link" : "text-muted"}`}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="mt-3 font-display text-2xl leading-tight text-fg">
                                {tab.label}
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                {tab.summary}
                            </p>
                            {selected && (
                                <Motion.span
                                    layoutId="showcase-active-rule"
                                    transition={{ duration: 0.28, ease: EASE_ARCHITECT }}
                                    className="absolute inset-x-0 bottom-0 h-[2.5px] bg-primary"
                                />
                            )}
                        </button>
                    )
                })}
            </div>

            <div className="mt-6 overflow-hidden rounded-lg border border-line-strong bg-card sheet-shadow">
                <div className="flex items-center justify-between border-b border-line bg-subtle/55 px-4 py-2.5 sm:px-6">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
                        <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                        <span>atsync.app / {current.id}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                        Interactive preview
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                </div>

                <AnimatePresence mode="wait">
                    <Motion.div
                        key={activeId}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24, ease: EASE_ARCHITECT }}
                    >
                        {activeId === "analysis" && <AnalysisMock />}
                        {activeId === "pipeline" && <PipelineMock />}
                        {activeId === "skills" && <SkillsMock />}
                    </Motion.div>
                </AnimatePresence>
            </div>
        </div>
    )
}

export default Showcase

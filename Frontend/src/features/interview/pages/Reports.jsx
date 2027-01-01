import { useState } from "react"
import { Link } from "react-router"
import { ArrowUpRight, FileSearch, FileText, Search } from "lucide-react"
import { useInterview } from "../hooks/useInterview"
import { useSeo } from "../../../shared/seo/useSeo"
import Coverage from "../../../ui/Coverage"
import EmptyState from "../../../ui/EmptyState"
import PageHeader from "../../../ui/PageHeader"
import Skeleton from "../../../ui/Skeleton"
import { Alert } from "../../../ui/Status"
import { control, primary, secondary } from "../../../ui/styles"
import { bySeverity } from "../gaps"

const PER_PAGE = 12
const BANDS = { all: [0, 100], strong: [80, 100], fair: [60, 79], low: [0, 59] }

const Reports = () => {
    useSeo({
        title: "All Reports",
        description: "Every resume analysis you have run, with its match score.",
        canonicalPath: "/reports",
        robots: "noindex,nofollow",
    })

    const { reports, loading, listError } = useInterview()
    const [searchQuery, setSearchQuery] = useState("")
    const [sortBy, setSortBy] = useState("newest")
    const [band, setBand] = useState("all")
    const [page, setPage] = useState(1)

    const filteredReports = (reports || [])
        .filter((report) => {
            const [low, high] = BANDS[band]
            const score = report.matchScore || 0
            if (score < low || score > high) return false
            const query = searchQuery.trim().toLowerCase()
            if (!query) return true
            return report?.title?.toLowerCase().includes(query)
        })
        .sort((a, b) => {
            if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt)
            if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt)
            if (sortBy === "score-desc") return (b.matchScore || 0) - (a.matchScore || 0)
            if (sortBy === "score-asc") return (a.matchScore || 0) - (b.matchScore || 0)
            return 0
        })

    const pages = Math.max(1, Math.ceil(filteredReports.length / PER_PAGE))
    const shownPage = Math.min(page, pages)

    const getScoreColor = (score) => {
        if (score >= 80) return "text-link"
        if (score >= 60) return "text-warning"
        return "text-danger"
    }

    if (loading) {
        return (
            <div role="status" aria-label="Loading reports" className="space-y-4">
                <Skeleton className="h-20" />
                <Skeleton className="h-64" />
            </div>
        )
    }

    return (
        <>
            <PageHeader
                eyebrow="Analysis Archive"
                title="All Reports"
                description="Every resume analysis stored in your account. Open any dossier to inspect its proof breakdown, questions and roadmap."
            >
                <Link to="/analyze" className={primary}>
                    <FileSearch className="h-4 w-4" aria-hidden="true" />
                    Analyse a resume
                </Link>
            </PageHeader>

            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-md">
                    <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                        aria-hidden="true"
                    />
                    <input
                        type="search"
                        aria-label="Search reports"
                        placeholder="Search by title…"
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setPage(1) }}
                        className={`w-full pl-9 ${control}`}
                    />
                </div>
                <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
                    <select
                        aria-label="Filter by score"
                        value={band}
                        onChange={(e) => { setBand(e.target.value); setPage(1) }}
                        className={`cursor-pointer ${control}`}
                    >
                        <option value="all">All scores</option>
                        <option value="strong">80% and over</option>
                        <option value="fair">60% to 79%</option>
                        <option value="low">Under 60%</option>
                    </select>
                    <label htmlFor="sort" className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        Sort
                    </label>
                    <select
                        id="sort"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className={`cursor-pointer ${control}`}
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="score-desc">Highest match score</option>
                        <option value="score-asc">Lowest match score</option>
                    </select>
                </div>
            </div>

            <Alert message={listError} className="mb-6" />

            {filteredReports.length > 0 ? (
                <div className="overflow-hidden rounded-lg border border-line bg-card">
                    <div className="hidden grid-cols-[minmax(0,1fr)_12rem_5rem] gap-x-6 border-b border-line bg-subtle/50 px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted md:grid">
                        <span>Report / Missing signals</span>
                        <span>Proof coverage</span>
                        <span className="text-right">Score</span>
                    </div>
                    <ul className="divide-y divide-line">
                        {filteredReports.slice((shownPage - 1) * PER_PAGE, shownPage * PER_PAGE).map((report) => {
                            const gaps = bySeverity(report.skillGaps)
                            return (
                                <li key={report._id}>
                                    <Link
                                        to={`/interview/${report._id}`}
                                        className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 px-5 py-4 transition-colors hover:bg-subtle/55 focus-visible:-outline-offset-2 md:grid-cols-[minmax(0,1fr)_12rem_5rem]"
                                    >
                                        <span className="min-w-0">
                                            <span className="block break-words font-semibold text-fg group-hover:text-link">
                                                {report.title || "Untitled"}
                                            </span>
                                            <span className="mt-1 block break-words text-xs text-muted">
                                                {gaps.length
                                                    ? `Missing: ${gaps.slice(0, 3).map((gap) => gap.skill).join(", ")}${gaps.length > 3 ? ` +${gaps.length - 3} more` : ""}`
                                                    : "No skill gaps flagged"}
                                            </span>
                                            <span className="mt-2 flex flex-wrap items-center gap-4 font-mono text-[11px] text-muted">
                                                <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                                                <span className="inline-flex items-center gap-1 font-medium text-link">
                                                    Review details
                                                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                                </span>
                                            </span>
                                        </span>
                                        <span className="order-last col-span-2 md:order-none md:col-span-1">
                                            <Coverage requirements={report.requirements} className="h-2.5" />
                                        </span>
                                        <span className={`text-right font-display text-3xl leading-none ${getScoreColor(report.matchScore)}`}>
                                            {report.matchScore || 0}%<span className="sr-only"> match</span>
                                        </span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            ) : listError ? null : (
                <EmptyState
                    icon={FileText}
                    title={
                        searchQuery || band !== "all"
                            ? searchQuery
                                ? "No report has that in its title."
                                : "No report in that score range."
                            : "No reports yet."
                    }
                    text="Analyse a resume against a job description to generate your first checkable report."
                >
                    <Link to="/analyze" className={primary}>Analyse a resume</Link>
                </EmptyState>
            )}

            {pages > 1 && (
                <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4 text-sm">
                    <button type="button" disabled={shownPage === 1} onClick={() => setPage(shownPage - 1)} className={secondary}>
                        Previous
                    </button>
                    <span className="font-mono text-xs text-muted">
                        Page {shownPage} of {pages}
                    </span>
                    <button type="button" disabled={shownPage === pages} onClick={() => setPage(shownPage + 1)} className={secondary}>
                        Next
                    </button>
                </nav>
            )}
        </>
    )
}

export default Reports

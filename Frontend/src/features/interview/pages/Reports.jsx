import { useState } from "react"
import { Link } from "react-router"
import { useInterview } from "../hooks/useInterview"
import { useSeo } from "../../../shared/seo/useSeo"
import PageHeader from "../../../ui/PageHeader"
import Skeleton from "../../../ui/Skeleton"
import { Alert } from "../../../ui/Status"
import { field, panel, primary, secondary } from "../../../ui/styles"
import { bySeverity } from "../gaps"

const PER_PAGE = 12
const BANDS = { all: [ 0, 100 ], strong: [ 80, 100 ], fair: [ 60, 79 ], low: [ 0, 59 ] }

const Reports = () => {
    useSeo({
        title: "All Reports",
        description: "Every resume analysis you have run, with its match score.",
        canonicalPath: "/reports",
        robots: "noindex,nofollow",
    })

    const { reports, loading, listError } = useInterview()

    const [searchQuery, setSearchQuery] = useState("")
    const [sortBy, setSortBy] = useState("newest") // newest, oldest, score-desc, score-asc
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
            if (sortBy === "newest") {
                return new Date(b.createdAt) - new Date(a.createdAt)
            }
            if (sortBy === "oldest") {
                return new Date(a.createdAt) - new Date(b.createdAt)
            }
            if (sortBy === "score-desc") {
                return (b.matchScore || 0) - (a.matchScore || 0)
            }
            if (sortBy === "score-asc") {
                return (a.matchScore || 0) - (b.matchScore || 0)
            }
            return 0
        })

    const pages = Math.max(1, Math.ceil(filteredReports.length / PER_PAGE))
    const shownPage = Math.min(page, pages)

    const getScoreColor = (score) => {
        if (score >= 80) return "text-success bg-success/10 border-success/20"
        if (score >= 60) return "text-warning bg-warning/10 border-warning/20"
        return "text-danger bg-danger/10 border-danger/20"
    }

    if (loading) {
        return (
            <div role="status" aria-label="Loading reports" className="space-y-4">
                <Skeleton />
                <Skeleton className="h-64" />
            </div>
        )
    }

    return (
        <>
            <PageHeader title="All reports" description="Every resume analysis you have run. Open one to see its score, questions and roadmap.">
                <Link to="/analyze" className={`shrink-0 text-center ${primary}`}>Analyse a resume</Link>
            </PageHeader>

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input
                    type="search"
                    aria-label="Search reports"
                    placeholder="Search by title"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setPage(1) }}
                    className={`sm:max-w-md ${field}`}
                />
                <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
                    <select aria-label="Filter by score" value={band} onChange={(e) => { setBand(e.target.value); setPage(1) }} className={`cursor-pointer ${field}`}>
                        <option value="all">All scores</option>
                        <option value="strong">80% and over</option>
                        <option value="fair">60% to 79%</option>
                        <option value="low">Under 60%</option>
                    </select>
                    <label htmlFor="sort" className="shrink-0 text-sm text-muted">Sort by</label>
                    <select id="sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={`cursor-pointer ${field}`}>
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="score-desc">Highest match score</option>
                        <option value="score-asc">Lowest match score</option>
                    </select>
                </div>
            </div>

            <Alert message={listError} className="mb-6" />

            {filteredReports.length > 0 ? (
                <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filteredReports.slice((shownPage - 1) * PER_PAGE, shownPage * PER_PAGE).map((report) => {
                        const gaps = bySeverity(report.skillGaps)
                        return (
                        <li key={report._id}>
                            <Link to={`/interview/${report._id}`} className={`group flex h-full flex-col gap-4 transition hover:border-primary ${panel}`}>
                                <span className="flex items-start justify-between gap-4">
                                    <span className="line-clamp-2 min-w-0 break-words font-semibold group-hover:text-link">
                                        {report.title || "Untitled"}
                                    </span>
                                    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${getScoreColor(report.matchScore)}`}>
                                        {report.matchScore || 0}%<span className="sr-only"> match</span>
                                    </span>
                                </span>

                                <span className="flex flex-wrap gap-2 text-xs text-muted">
                                    {gaps.length ? (
                                        <>
                                            {gaps.slice(0, 3).map((gap) => (
                                                <span key={gap.skill} className="max-w-full break-words rounded-lg border border-line bg-page px-2.5 py-1">{gap.skill}</span>
                                            ))}
                                            {gaps.length > 3 && <span className="py-1">+{gaps.length - 3} more</span>}
                                        </>
                                    ) : (
                                        <span className="py-1">No skill gaps found</span>
                                    )}
                                </span>

                                <span className="mt-auto flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
                                    <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                                    <span className="font-semibold text-link">Review details</span>
                                </span>
                            </Link>
                        </li>
                        )
                    })}
                </ul>
            ) : listError ? null : (
                <p className={`text-center text-sm text-muted ${panel}`}>
                    {searchQuery || band !== "all" ? (searchQuery ? "No report has that in its title." : "No report has a score in that range.") : "No reports yet. Analyse a resume against a job to get your first one."}
                </p>
            )}

            {pages > 1 && (
                <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4 text-sm">
                    <button type="button" disabled={shownPage === 1} onClick={() => setPage(shownPage - 1)} className={secondary}>Previous</button>
                    <span>Page {shownPage} of {pages}</span>
                    <button type="button" disabled={shownPage === pages} onClick={() => setPage(shownPage + 1)} className={secondary}>Next</button>
                </nav>
            )}
        </>
    )
}

export default Reports

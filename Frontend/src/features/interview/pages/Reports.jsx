import { useState } from "react"
import { Link } from "react-router"
import { useInterview } from "../hooks/useInterview"
import { useSeo } from "../../../shared/seo/useSeo"
import PageHeader from "../../../ui/PageHeader"
import Skeleton from "../../../ui/Skeleton"
import { Alert } from "../../../ui/Status"
import { field, panel, primary } from "../../../ui/styles"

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

    const filteredReports = (reports || [])
        .filter((report) => {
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
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`sm:max-w-md ${field}`}
                />
                <div className="flex items-center gap-3">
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
                    {filteredReports.map((report) => (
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
                                    {report.skillGaps?.length ? (
                                        <>
                                            {report.skillGaps.slice(0, 3).map((gap) => (
                                                <span key={gap.skill} className="max-w-full break-words rounded-lg border border-line bg-page px-2.5 py-1">{gap.skill}</span>
                                            ))}
                                            {report.skillGaps.length > 3 && <span className="py-1">+{report.skillGaps.length - 3} more</span>}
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
                    ))}
                </ul>
            ) : listError ? null : (
                <p className={`text-center text-sm text-muted ${panel}`}>
                    {searchQuery ? "No report has that in its title." : "No reports yet. Analyse a resume against a job to get your first one."}
                </p>
            )}
        </>
    )
}

export default Reports

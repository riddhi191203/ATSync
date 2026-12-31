import React, { useState } from "react"
import { Link, useNavigate } from "react-router"
import { useInterview } from "../hooks/useInterview"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, Loading } from "../../../ui/Status"

const Reports = () => {
    useSeo({
        title: "All Reports",
        description: "Explore all your generated AI resume analysis reports and ATS scores.",
        canonicalPath: "/reports",
        robots: "noindex,nofollow",
    })

    const navigate = useNavigate()
    const { reports, loading, listError } = useInterview()

    const [searchQuery, setSearchQuery] = useState("")
    const [sortBy, setSortBy] = useState("newest") // newest, oldest, score-desc, score-asc

    const filteredReports = (reports || [])
        .filter((report) => {
            const query = searchQuery.trim().toLowerCase()
            if (!query) return true
            return (
                report?.title?.toLowerCase().includes(query) ||
                report?.company?.toLowerCase().includes(query)
            )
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
        return <Loading title="Loading reports..." />
    }

    return (
        <>
                    <section className="mb-10">
                        <div className="mb-4 flex items-center gap-3">
                            <span className="text-sm font-semibold uppercase tracking-widest text-link">
                                History
                            </span>
                            <div className="h-px flex-1 bg-subtle"></div>
                        </div>

                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                            <div>
                                <h1 className="text-4xl font-black tracking-tight text-fg sm:text-3xl">
                                    All Reports
                                </h1>
                                <p className="mt-2 text-muted max-w-xl">
                                    Browse, filter, and review all AI-powered ATS resume analysis and preparation roadmaps you have generated.
                                </p>
                            </div>

                            {/* Back Button */}
                            <Link
                                to="/"
                                className="self-start md:self-auto flex items-center gap-2 rounded-2xl border border-line-strong bg-card px-5 py-3 text-sm text-fg-soft transition hover:border-line-strong hover:text-fg"
                            >
                                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                                Back to Dashboard
                            </Link>
                        </div>
                    </section>

                    {/* Filter and Sort bar */}
                    <div className="mb-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 rounded-2xl border border-line bg-card p-4">
                        <div className="flex-1 max-w-md relative">
                            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted text-[18px]">search</span>
                            <input
                                type="text"
                                placeholder="Search by role or company..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl border border-line-strong bg-page pl-10 pr-4 py-2 text-sm text-fg outline-none transition placeholder:text-muted focus:border-primary"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label htmlFor="sort" className="text-xs font-bold uppercase tracking-wider text-muted">Sort By:</label>
                            <select
                                id="sort"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="rounded-xl border border-line-strong bg-page px-4 py-2 text-sm text-fg outline-none focus:border-primary cursor-pointer"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="score-desc">Highest Match Score</option>
                                <option value="score-asc">Lowest Match Score</option>
                            </select>
                        </div>
                    </div>

                    <Alert message={listError} className="mb-6" />

                    {/* Reports Grid */}
                    {filteredReports.length > 0 ? (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {filteredReports.map((report) => (
                                <div
                                    key={report._id}
                                    onClick={() => navigate(`/interview/${report._id}`)}
                                    className="group cursor-pointer rounded-2xl border border-line bg-card p-5 shadow-lg shadow-black/5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-sm"
                                >
                                    <div className="mb-4 flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <h3 className="text-base font-semibold leading-snug text-fg group-hover:text-link transition line-clamp-2">
                                                {report.title || "Untitled Role"}
                                            </h3>
                                            {report.company && (
                                                <p className="text-xs text-muted mt-1 line-clamp-1">
                                                    {report.company}
                                                </p>
                                            )}
                                        </div>

                                        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-black ${getScoreColor(report.matchScore)}`}>
                                            {report.matchScore || 0}%
                                        </span>
                                    </div>

                                    <div className="mb-5 flex flex-wrap gap-2">
                                        {report.skillGaps && report.skillGaps.length > 0 ? (
                                            report.skillGaps.slice(0, 3).map((gap, i) => (
                                                <span key={i} className="rounded-lg bg-page border border-line px-2.5 py-1 text-[10px] text-muted">
                                                    {gap.skill}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-[10px] text-success bg-success/10 rounded-lg px-2.5 py-1">All Skills Match</span>
                                        )}
                                        {report.skillGaps && report.skillGaps.length > 3 && (
                                            <span className="rounded-lg bg-page border border-line px-2 py-1 text-[10px] text-muted">
                                                +{report.skillGaps.length - 3} more
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-line/80 text-xs text-muted">
                                        <div className="flex items-center gap-1">
                                            <span className="material-symbols-outlined text-[14px]">calendar_month</span>
                                            <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <span className="font-semibold text-link group-hover:underline flex items-center gap-0.5">
                                            Review details
                                            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : listError ? null : (
                        <div className="rounded-3xl border border-dashed border-line p-12 text-center max-w-md mx-auto space-y-4">
                            <span className="material-symbols-outlined text-3xl text-muted">folder_open</span>
                            <h3 className="text-xl font-bold text-fg">No Reports Found</h3>
                            <p className="text-sm text-muted leading-relaxed">
                                {searchQuery ? "No reports match your search query. Try adjusting your terms." : "You haven't generated any resume analysis reports yet. Upload a resume to get started!"}
                            </p>
                            {!searchQuery && (
                                <Link to="/analyze" className="inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover">
                                    Analyse a resume
                                </Link>
                            )}
                        </div>
                    )}
        </>
    )
}

export default Reports

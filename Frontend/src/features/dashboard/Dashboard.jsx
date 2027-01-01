import { useEffect, useState } from "react"
import { Link } from "react-router"
import { ArrowUpRight, FileSearch, Search } from "lucide-react"
import { useAuth } from "../auth/hooks/useAuth"
import { useInterview } from "../interview/hooks/useInterview"
import ProgressCard from "../interview/components/ProgressCard"
import { listResumes } from "../resumes/services/resumes.api"
import { useSeo } from "../../shared/seo/useSeo"
import Coverage from "../../ui/Coverage"
import PageHeader from "../../ui/PageHeader"
import Skeleton from "../../ui/Skeleton"
import { Alert } from "../../ui/Status"
import { control, eyebrow, panel, primary } from "../../ui/styles"
import Overview from "./Overview"

const RECENT_LIMIT = 6

const RecentReports = ({ reports, listError }) => {
    const [query, setQuery] = useState("")
    const wanted = query.trim().toLowerCase()
    const found = reports.filter((report) => !wanted || report.title?.toLowerCase().includes(wanted))

    return (
        <section aria-labelledby="recent-heading" className={`${panel} !p-0 overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <div>
                    <p className={eyebrow}>Archive</p>
                    <h2 id="recent-heading" className="mt-0.5 font-display text-2xl leading-none text-fg">
                        Recent Reports
                    </h2>
                </div>
                {reports.length > 0 && (
                    <Link
                        to="/reports"
                        className="inline-flex min-h-6 items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-link hover:underline"
                    >
                        View all ({reports.length})
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                )}
            </div>

            <div className="px-5 py-4 sm:px-6">
                <Alert message={listError} className="mb-3" />

                {reports.length === 0 ? (
                    !listError && (
                        <p className="py-4 text-sm text-muted">
                            No reports yet. Analyse a resume against a job description to generate your first proof report.
                        </p>
                    )
                ) : (
                    <>
                        <div className="relative mb-3">
                            <Search
                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                aria-label="Search reports"
                                placeholder="Filter reports by title…"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                className={`w-full pl-9 ${control}`}
                            />
                        </div>

                        {found.length === 0 && (
                            <p className="py-4 text-sm text-muted">No report has that in its title.</p>
                        )}

                        <ul className="-mx-5 divide-y divide-line border-t border-line sm:-mx-6">
                            {found.slice(0, RECENT_LIMIT).map((report) => {
                                const score = Number(report.matchScore) || 0
                                const tone =
                                    score >= 80 ? "text-link" : score >= 60 ? "text-warning" : "text-danger"
                                return (
                                    <li key={report._id}>
                                        <Link
                                            to={`/interview/${report._id}`}
                                            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 px-5 py-3.5 transition-colors hover:bg-subtle/50 sm:grid-cols-[minmax(0,1fr)_10rem_4.5rem] sm:px-6"
                                        >
                                            <span className="min-w-0">
                                                <span className="block break-words text-sm font-medium text-fg group-hover:text-link">
                                                    {report.title || "Untitled"}
                                                </span>
                                                <span className="mt-0.5 block font-mono text-[11px] text-muted">
                                                    {new Date(report.createdAt).toLocaleDateString()}
                                                </span>
                                            </span>
                                            <span className="order-last col-span-2 sm:order-none sm:col-span-1">
                                                <Coverage requirements={report.requirements} className="h-2" />
                                            </span>
                                            <span className={`text-right font-display text-2xl leading-none ${tone}`}>
                                                {score}%<span className="sr-only"> match</span>
                                            </span>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </>
                )}
            </div>
        </section>
    )
}

const Dashboard = () => {
    useSeo({
        title: "Dashboard",
        description: "Your job search at a glance.",
        canonicalPath: "/",
        robots: "noindex,nofollow",
    })

    const { user } = useAuth()
    const { loading, reports, listError } = useInterview()
    const [resumeCount, setResumeCount] = useState(0)

    useEffect(() => {
        listResumes()
            .then((data) => setResumeCount(data.resumes.length))
            .catch((error) => console.log(error))
    }, [])

    const waiting = loading && !reports?.length

    return (
        <>
            <PageHeader
                eyebrow="Career Command Center"
                title={`Welcome back, ${user?.username ?? ""}`}
                description="Your next priority, pipeline movement, recurring skill gaps and score progression."
            >
                <Link to="/analyze" className={primary}>
                    <FileSearch className="h-4 w-4" aria-hidden="true" />
                    Analyse a resume
                </Link>
            </PageHeader>

            {waiting ? (
                <div role="status" aria-label="Loading your dashboard" className="space-y-4">
                    <Skeleton className="h-48" />
                    <Skeleton className="h-64" />
                </div>
            ) : (
                <>
                    {!listError && <Overview reports={reports || []} resumeCount={resumeCount} />}
                    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
                        <RecentReports reports={reports || []} listError={listError} />
                        <ProgressCard reports={reports} />
                    </div>
                </>
            )}
        </>
    )
}

export default Dashboard

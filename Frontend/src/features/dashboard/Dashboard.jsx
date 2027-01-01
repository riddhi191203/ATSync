import { useEffect, useState } from "react"
import { Link } from "react-router"
import { useAuth } from "../auth/hooks/useAuth"
import { useInterview } from "../interview/hooks/useInterview"
import ProgressCard from "../interview/components/ProgressCard"
import { listResumes } from "../resumes/services/resumes.api"
import { useSeo } from "../../shared/seo/useSeo"
import Coverage from "../../ui/Coverage"
import PageHeader from "../../ui/PageHeader"
import Skeleton from "../../ui/Skeleton"
import { Alert } from "../../ui/Status"
import { field, panel, primary } from "../../ui/styles"
import Overview from "./Overview"

const RECENT_LIMIT = 5

const RecentReports = ({ reports, listError }) => {
    const [query, setQuery] = useState("")
    const wanted = query.trim().toLowerCase()
    const found = reports.filter((report) => !wanted || report.title?.toLowerCase().includes(wanted))

    return (
        <section aria-labelledby="recent-heading" className={panel}>
            <div className="flex items-baseline justify-between gap-3">
                <h2 id="recent-heading" className="text-lg font-semibold">Recent reports</h2>
                {reports.length > 0 && <Link to="/reports" className="text-sm text-link hover:underline">View all {reports.length}</Link>}
            </div>

            <Alert message={listError} className="mt-4" />

            {reports.length === 0 ? (
                !listError && <p className="mt-4 text-sm text-muted">No reports yet. Analyse a resume against a job to get your first one.</p>
            ) : (
                <>
                    <input type="search" aria-label="Search reports" placeholder="Search by title" value={query} onChange={(e) => setQuery(e.target.value)} className={`mt-4 ${field}`} />
                    {found.length === 0 && <p className="mt-4 text-sm text-muted">No report has that in its title.</p>}
                    <ul className="mt-2 divide-y divide-line">
                        {found.slice(0, RECENT_LIMIT).map((report) => (
                            <li key={report._id}>
                                <Link to={`/interview/${report._id}`} className="flex items-center justify-between gap-4 py-3 hover:text-link">
                                    <span className="min-w-0">
                                        <span className="block break-words text-sm font-medium">{report.title || "Untitled"}</span>
                                        <span className="text-xs text-muted">{new Date(report.createdAt).toLocaleDateString()}</span>
                                        <span className="mt-1.5 block max-w-56"><Coverage requirements={report.requirements} className="h-1.5" /></span>
                                    </span>
                                    <span className="shrink-0 font-display text-xl font-semibold">{report.matchScore || 0}%<span className="sr-only"> match</span></span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    )
}

const Dashboard = () => {
    useSeo({ title: "Dashboard", description: "Your job search at a glance.", canonicalPath: "/", robots: "noindex,nofollow" })

    const { user } = useAuth()
    const { loading, reports, listError } = useInterview()
    // Only used to tick the first step for a new user; if it fails the step stays open.
    const [resumeCount, setResumeCount] = useState(0)

    useEffect(() => {
        listResumes()
            .then((data) => setResumeCount(data.resumes.length))
            .catch((error) => console.log(error))
    }, [])

    const waiting = loading && !reports?.length

    return (
        <>
            <PageHeader title={`Welcome back, ${user?.username ?? ""}`} description="What to do next in your job search, and where things stand.">
                <Link to="/analyze" className={`shrink-0 text-center ${primary}`}>Analyse a resume</Link>
            </PageHeader>

            {waiting ? (
                <div role="status" aria-label="Loading your dashboard" className="space-y-4">
                    <Skeleton />
                    <Skeleton className="h-64" />
                </div>
            ) : (
                <>
                    {!listError && <Overview reports={reports || []} resumeCount={resumeCount} />}
                    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <RecentReports reports={reports || []} listError={listError} />
                        <ProgressCard reports={reports} />
                    </div>
                </>
            )}
        </>
    )
}

export default Dashboard

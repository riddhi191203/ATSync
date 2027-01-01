import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { listApplications } from "../applications/services/applications.api"
import { formatDay, isDue } from "../applications/stages"
import { listSkills } from "../skills/services/skills.api"
import { listSessions } from "../practice/services/practice.api"
import { Alert } from "../../ui/Status"
import Skeleton from "../../ui/Skeleton"
import { nextMilestone } from "./nextMilestone"

const card = "block h-full rounded-xl border border-line bg-card p-4 transition-colors hover:border-primary"

const Action = ({ to, kind, title, detail }) => (
    <li>
        <Link to={to} className={card}>
            <p className="text-xs font-semibold text-link">{kind}</p>
            <p className="mt-1 break-words font-semibold">{title}</p>
            <p className="break-words text-sm text-muted">{detail}</p>
        </Link>
    </li>
)

/** What to do next, and a few counts. Everything shown comes from the user's own records. */
const Overview = ({ reports, resumeCount }) => {
    const [data, setData] = useState(null)
    const [failed, setFailed] = useState(false)

    const load = useCallback(
        () => Promise.all([
            listApplications(),
            listSkills(),
            // Practice is only a suggestion, so the rest still shows if it cannot be read.
            listSessions().catch(() => ({ sessions: [] }))
        ])
            .then(([ { applications }, { skills, gaps }, { sessions } ]) => {
                setData({ applications, skills, gaps, sessions })
                setFailed(false)
            })
            .catch(() => setFailed(true)),
        []
    )

    useEffect(() => {
        load()
    }, [load])

    if (failed) return <Alert message="Your overview could not be loaded. Refresh the page to try again." className="mb-8" />
    if (!data) return <Skeleton className="mb-8 h-40" />

    const { applications, skills, gaps, sessions } = data
    const isNew = reports.length === 0 && applications.length === 0

    if (isNew) {
        const steps = [
            { to: "/resumes", title: "Save your resume", detail: resumeCount ? "Done" : "Upload it once and reuse it." },
            { to: "/analyze", title: "Analyse a job", detail: "Compare your resume with a job description." },
            { to: "/applications", title: "Track an application", detail: "Note where you applied and when to follow up." }
        ]
        return (
            <section aria-label="Get started" className="mb-8">
                <h2 className="mb-3 text-base font-semibold">Get started</h2>
                <ol className="grid gap-4 md:grid-cols-3">
                    {steps.map((step, index) => <Action key={step.title} to={step.to} kind={`Step ${index + 1}`} title={step.title} detail={step.detail} />)}
                </ol>
            </section>
        )
    }

    const due = applications.filter(isDue)
    const milestone = nextMilestone(reports)
    const unfinished = sessions.find((session) => session.answered < session.total)
    const actions = [
        due.length > 0 && {
            to: "/applications",
            kind: due.length === 1 ? "Follow-up due" : `${due.length} follow-ups due`,
            title: `${due[0].jobTitle} at ${due[0].company}`,
            detail: `Planned for ${formatDay(due[0].followUpAt)}`
        },
        milestone && {
            to: `/interview/${milestone.report._id}`,
            kind: `Next on your plan: day ${milestone.day.day}`,
            title: milestone.day.focus,
            detail: milestone.report.title
        },
        gaps.length > 0 && {
            to: "/skills",
            kind: "Skill gap",
            title: gaps[0].name,
            detail: `Asked for and not shown in ${gaps[0].reports} ${gaps[0].reports === 1 ? "report" : "reports"}`
        },
        unfinished && {
            to: `/practice/${unfinished._id}`,
            kind: "Unfinished practice",
            title: unfinished.role,
            detail: `${unfinished.answered} of ${unfinished.total} questions assessed`
        }
    ].filter(Boolean)

    const counts = [
        [ "Applications in progress", applications.filter((a) => a.stage === "applied" || a.stage === "interview").length, "/applications", "work", `${applications.length} tracked in all` ],
        [ "Offers", applications.filter((a) => a.stage === "offer").length, "/applications", "celebration", "Marked as Offer" ],
        [ "Reports", reports.length, "/reports", "description", "Resume analyses" ],
        [ "Skills listed", skills.length, "/skills", "psychology", "In your collection" ]
    ]

    return (
        <section aria-label="Overview" className="mb-8">
            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {counts.map(([ label, value, to, icon, note ]) => (
                    <li key={label}>
                        <Link to={to} className={card}>
                            <span className="flex items-start justify-between gap-2">
                                <span className="text-sm text-muted">{label}</span>
                                <span aria-hidden className="material-symbols-outlined text-link">{icon}</span>
                            </span>
                            <span className="mt-1 block text-2xl font-semibold">{value}</span>
                            <span className="block text-xs text-muted">{note}</span>
                        </Link>
                    </li>
                ))}
            </ul>
            {actions.length > 0 && (
                <>
                    <h2 className="mb-3 mt-6 text-base font-semibold">Next actions</h2>
                    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {actions.map((action) => <Action key={action.to + action.kind} {...action} />)}
                    </ul>
                </>
            )}
        </section>
    )
}

export default Overview

import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { listApplications } from "../applications/services/applications.api"
import { formatDay, isDue } from "../applications/stages"
import { listSkills } from "../skills/services/skills.api"
import { Alert } from "../../ui/Status"
import Skeleton from "../../ui/Skeleton"
import { nextMilestone } from "./nextMilestone"

const card = "block rounded-2xl border border-line bg-card p-4 transition hover:border-primary/60"

const Action = ({ to, kind, title, detail }) => (
    <li>
        <Link to={to} className={card}>
            <p className="text-xs font-semibold uppercase tracking-widest text-link">{kind}</p>
            <p className="mt-1 break-words font-semibold text-fg">{title}</p>
            <p className="break-words text-sm text-muted">{detail}</p>
        </Link>
    </li>
)

/** What to do next, and a few counts. Everything shown comes from the user's own records. */
const Overview = ({ reports, resumeCount }) => {
    const [data, setData] = useState(null)
    const [failed, setFailed] = useState(false)

    const load = useCallback(
        () => Promise.all([ listApplications(), listSkills() ])
            .then(([ { applications }, { skills, gaps } ]) => {
                setData({ applications, skills, gaps })
                setFailed(false)
            })
            .catch(() => setFailed(true)),
        []
    )

    useEffect(() => {
        load()
    }, [load])

    if (failed) return <Alert message="Your overview could not be loaded. Refresh the page to try again." className="mb-8" />
    if (!data) return <Skeleton className="mb-10 h-40" />

    const { applications, skills, gaps } = data
    const isNew = reports.length === 0 && applications.length === 0

    if (isNew) {
        const steps = [
            { to: "/resumes", title: "Save your resume", detail: resumeCount ? "Done" : "Upload it once and reuse it." },
            { to: "/analyze", title: "Analyse a job", detail: "Compare your resume with a job description." },
            { to: "/applications", title: "Track an application", detail: "Note where you applied and when to follow up." }
        ]
        return (
            <section aria-label="Get started" className="mb-10">
                <h2 className="mb-3 text-lg font-semibold">Get started</h2>
                <ol className="grid gap-4 md:grid-cols-3">
                    {steps.map((step, index) => <Action key={step.title} to={step.to} kind={`Step ${index + 1}`} title={step.title} detail={step.detail} />)}
                </ol>
            </section>
        )
    }

    const due = applications.filter(isDue)
    const milestone = nextMilestone(reports)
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
        }
    ].filter(Boolean)

    const counts = [
        [ "Applications in progress", applications.filter((a) => a.stage === "applied" || a.stage === "interview").length, "/applications" ],
        [ "Offers", applications.filter((a) => a.stage === "offer").length, "/applications" ],
        [ "Reports", reports.length, "/reports" ],
        [ "Skills listed", skills.length, "/skills" ]
    ]

    return (
        <section aria-label="Overview" className="mb-10">
            {actions.length > 0 && (
                <>
                    <h2 className="mb-3 text-lg font-semibold">Next actions</h2>
                    <ul className="mb-4 grid gap-4 md:grid-cols-3">
                        {actions.map((action) => <Action key={action.to + action.kind} {...action} />)}
                    </ul>
                </>
            )}
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {counts.map(([ label, value, to ]) => (
                    <li key={label}>
                        <Link to={to} className={card}>
                            <span className="block text-2xl font-black text-fg">{value}</span>
                            <span className="text-sm text-muted">{label}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default Overview

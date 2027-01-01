import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { listApplications } from "../applications/services/applications.api"
import { formatDay, isDue } from "../applications/stages"
import { listSkills } from "../skills/services/skills.api"
import { listSessions } from "../practice/services/practice.api"
import { Alert } from "../../ui/Status"
import Skeleton from "../../ui/Skeleton"
import Pipeline from "../../ui/Pipeline"
import { nextMilestone } from "./nextMilestone"

const list = "divide-y divide-line overflow-hidden rounded-xl border border-line bg-card"

const Action = ({ to, kind, title, detail }) => (
    <li>
        <Link to={to} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 px-5 py-4 hover:bg-subtle focus-visible:-outline-offset-2 sm:grid-cols-[13rem_minmax(0,1fr)_auto]">
            <p className="col-span-2 text-xs font-semibold text-link sm:col-span-1 sm:text-sm">{kind}</p>
            <div className="min-w-0">
                <p className="break-words font-semibold">{title}</p>
                <p className="break-words text-sm text-muted">{detail}</p>
            </div>
            <span aria-hidden className="material-symbols-outlined text-muted group-hover:text-fg">chevron_right</span>
        </Link>
    </li>
)

// The one thing to do now, set apart from the rest.
const Focus = ({ to, kind, title, detail }) => (
    <Link to={to} className="group block rounded-xl border border-line border-l-4 border-l-primary bg-card p-6 hover:bg-subtle sm:p-8">
        <p className="text-sm font-semibold text-link">{kind}</p>
        <p className="mt-2 break-words font-display text-2xl font-semibold leading-tight sm:text-3xl">{title}</p>
        <p className="mt-2 break-words text-fg-soft">{detail}</p>
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold group-hover:underline">
            Open
            <span aria-hidden className="material-symbols-outlined !text-[18px]">arrow_forward</span>
        </span>
    </Link>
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
            { to: "/resumes", title: "Save your resume", done: resumeCount > 0, detail: resumeCount ? "Done" : "Upload it once and reuse it." },
            { to: "/analyze", title: "Analyse a job", detail: "Compare your resume with a job description." },
            { to: "/applications", title: "Track an application", detail: "Note where you applied and when to follow up." }
        ]
        const done = steps.filter((step) => step.done).length
        return (
            <section aria-label="Get started" className="mb-8">
                <div className="mb-3 flex items-baseline justify-between gap-3">
                    <h2 className="text-lg font-semibold">Get started</h2>
                    <p className="text-sm text-muted">{done} of {steps.length} done</p>
                </div>
                <div aria-hidden className="mb-4 grid grid-cols-3 gap-1">
                    {steps.map((step, index) => <span key={step.title} className={`h-1.5 rounded-full ${index < done ? "bg-primary" : "bg-line"}`} />)}
                </div>
                <ol className={list}>
                    {steps.map((step, index) => <Action key={step.title} to={step.to} kind={step.done ? "Done" : `Step ${index + 1}`} title={step.title} detail={step.detail} />)}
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
        [ "Applications in progress", applications.filter((a) => a.stage === "applied" || a.stage === "interview").length, "/applications", `${applications.length} tracked in all` ],
        [ "Offers", applications.filter((a) => a.stage === "offer").length, "/applications", "Marked as Offer" ],
        [ "Reports", reports.length, "/reports", "Resume analyses" ],
        [ "Skills listed", skills.length, "/skills", "In your collection" ]
    ]

    const [ first, ...rest ] = actions
    const most = Math.max(1, ...gaps.map((gap) => gap.reports))

    return (
        <section aria-label="Overview" className="mb-6 grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
            <div className="min-w-0">
                <h2 className="mb-3 text-lg font-semibold">Next actions</h2>
                {first ? <Focus {...first} /> : <p className="rounded-xl border border-line bg-card p-5 text-sm text-muted">Nothing is waiting on you. Analyse another job when you find one.</p>}
                {rest.length > 0 && <ul className={`mt-3 ${list}`}>{rest.map((action) => <Action key={action.to + action.kind} {...action} />)}</ul>}
            </div>

            <div className="min-w-0 space-y-6">
                <div>
                    <h2 className="mb-3 text-lg font-semibold">Where things stand</h2>
                    <ul className={list}>
                        {counts.map(([ label, value, to, note ]) => (
                            <li key={label}>
                                <Link to={to} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-subtle focus-visible:-outline-offset-2">
                                    <span className="min-w-0">
                                        <span className="block text-sm font-medium">{label}</span>
                                        <span className="block text-xs text-muted">{note}</span>
                                    </span>
                                    <span className="font-display text-2xl font-semibold">{value}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {applications.length > 0 && (
                    <div>
                        <h2 className="mb-3 text-lg font-semibold">Application pipeline</h2>
                        <Pipeline applications={applications} />
                    </div>
                )}

                {gaps.length > 0 && (
                    <div>
                        <h2 className="mb-3 text-lg font-semibold">Most asked, not shown</h2>
                        <ul className="space-y-2.5">
                            {gaps.slice(0, 4).map((gap) => (
                                <li key={gap.key} className="grid grid-cols-[7rem_minmax(0,1fr)_auto] items-center gap-3 text-sm">
                                    <span className="truncate">{gap.name}</span>
                                    <span aria-hidden className="h-2 rounded-[2px] bg-subtle"><span className="hatched block h-2 rounded-[2px]" style={{ width: `${(gap.reports / most) * 100}%` }} /></span>
                                    <span className="text-xs text-muted">{gap.reports} {gap.reports === 1 ? "report" : "reports"}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </section>
    )
}

export default Overview

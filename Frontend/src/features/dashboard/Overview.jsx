import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { ArrowRight, Check, ChevronRight } from "lucide-react"
import { listApplications } from "../applications/services/applications.api"
import { formatDay, isDue } from "../applications/stages"
import { listSkills } from "../skills/services/skills.api"
import { listSessions } from "../practice/services/practice.api"
import { Alert } from "../../ui/Status"
import Skeleton from "../../ui/Skeleton"
import Pipeline from "../../ui/Pipeline"
import { eyebrow } from "../../ui/styles"
import { nextMilestone } from "./nextMilestone"

const ledger = "divide-y divide-line overflow-hidden rounded-lg border border-line bg-card"

const ActionRow = ({ to, kind, title, detail, done = false }) => (
    <li>
        <Link
            to={to}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 px-5 py-3.5 transition-colors hover:bg-subtle/60 focus-visible:-outline-offset-2 sm:grid-cols-[12rem_minmax(0,1fr)_auto]"
        >
            <p className="col-span-2 flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-link sm:col-span-1">
                {done && <Check className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />}
                {kind}
            </p>
            <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-fg">{title}</p>
                <p className="break-words text-xs text-muted">{detail}</p>
            </div>
            <ChevronRight
                className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-fg"
                aria-hidden="true"
            />
        </Link>
    </li>
)

// The single highest-priority next action, presented as an obsidian editorial brief.
const Focus = ({ to, kind, title, detail }) => (
    <Link
        to={to}
        data-theme="dark"
        className="editorial-grid group relative block overflow-hidden rounded-lg border border-line-strong bg-page p-6 text-fg sheet-shadow transition-colors hover:bg-card sm:p-7"
    >
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-link" />
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-link">
            {kind}
        </p>
        <p className="mt-2.5 break-words font-display text-3xl leading-[1.06] text-fg sm:text-[2.25rem]">
            {title}
        </p>
        <p className="mt-2 max-w-xl break-words text-sm leading-relaxed text-fg-soft">
            {detail}
        </p>
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-fg group-hover:text-link">
            Open brief
            <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
            />
        </span>
    </Link>
)

/** Career command center overview: real records only, never fabricated numbers. */
const Overview = ({ reports, resumeCount }) => {
    const [data, setData] = useState(null)
    const [failed, setFailed] = useState(false)

    const load = useCallback(
        () =>
            Promise.all([
                listApplications(),
                listSkills(),
                listSessions().catch(() => ({ sessions: [] })),
            ])
                .then(([{ applications }, { skills, gaps }, { sessions }]) => {
                    setData({ applications, skills, gaps, sessions })
                    setFailed(false)
                })
                .catch(() => setFailed(true)),
        []
    )

    useEffect(() => {
        load()
    }, [load])

    if (failed) {
        return <Alert message="Your overview could not be loaded. Refresh the page to try again." className="mb-6" />
    }
    if (!data) return <Skeleton className="mb-6 h-48" />

    const { applications, skills, gaps, sessions } = data
    const isNew = reports.length === 0 && applications.length === 0

    if (isNew) {
        const steps = [
            {
                to: "/resumes",
                title: "Save your resume",
                done: resumeCount > 0,
                detail: resumeCount ? "Stored in your library and ready to reuse." : "Upload a PDF once and keep versions.",
            },
            {
                to: "/analyze",
                title: "Analyse a target job",
                done: false,
                detail: "Compare your resume against a real job description.",
            },
            {
                to: "/applications",
                title: "Track an application",
                done: false,
                detail: "Log where you applied and set follow-up reminders.",
            },
        ]
        const done = steps.filter((step) => step.done).length
        return (
            <section aria-label="Get started" className="mb-7 rounded-lg border border-line bg-card p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                        <p className={eyebrow}>First-run checklist</p>
                        <h2 className="mt-0.5 font-display text-3xl leading-none text-fg">Get started</h2>
                    </div>
                    <p className="font-mono text-xs text-muted">
                        <span className="font-semibold text-link">{done}</span> / {steps.length} complete
                    </p>
                </div>
                <div aria-hidden="true" className="mb-5 grid grid-cols-3 gap-1.5">
                    {steps.map((step, index) => (
                        <span
                            key={step.title}
                            className={`h-1.5 rounded-[2px] ${index < done ? "bg-primary" : "bg-subtle"}`}
                        />
                    ))}
                </div>
                <ol className={ledger}>
                    {steps.map((step, index) => (
                        <ActionRow
                            key={step.title}
                            to={step.to}
                            done={step.done}
                            kind={step.done ? "Done" : `Step 0${index + 1}`}
                            title={step.title}
                            detail={step.detail}
                        />
                    ))}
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
            detail: `Planned for ${formatDay(due[0].followUpAt)}`,
        },
        milestone && {
            to: `/interview/${milestone.report._id}`,
            kind: `Next on your plan: day ${milestone.day.day}`,
            title: milestone.day.focus,
            detail: milestone.report.title,
        },
        gaps.length > 0 && {
            to: "/skills",
            kind: "Skill gap",
            title: gaps[0].name,
            detail: `Asked for and not shown in ${gaps[0].reports} ${gaps[0].reports === 1 ? "report" : "reports"}`,
        },
        unfinished && {
            to: `/practice/${unfinished._id}`,
            kind: "Unfinished practice",
            title: unfinished.role,
            detail: `${unfinished.answered} of ${unfinished.total} questions assessed`,
        },
    ].filter(Boolean)

    const counts = [
        ["In progress", applications.filter((a) => a.stage === "applied" || a.stage === "interview").length, "/applications", `${applications.length} tracked`],
        ["Offers", applications.filter((a) => a.stage === "offer").length, "/applications", "Active offers"],
        ["Reports", reports.length, "/reports", "Proof analyses"],
        ["Skills listed", skills.length, "/skills", "In collection"],
    ]

    const [first, ...rest] = actions
    const most = Math.max(1, ...gaps.map((gap) => gap.reports))

    return (
        <section aria-label="Overview" className="mb-7 space-y-6">
            {/* Top asymmetric command band: primary brief + 2x2 hairline ledger */}
            <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
                <div className="flex flex-col">
                    <p className={`mb-2 ${eyebrow}`}>Next actions</p>
                    {first ? (
                        <Focus {...first} />
                    ) : (
                        <div className="flex flex-1 items-center rounded-lg border border-line bg-card p-6 text-sm text-muted">
                            Nothing is waiting on you. Analyse another job when you find one.
                        </div>
                    )}
                    {rest.length > 0 && (
                        <ul className={`mt-3 ${ledger}`}>
                            {rest.map((action) => (
                                <ActionRow key={action.to + action.kind} {...action} />
                            ))}
                        </ul>
                    )}
                </div>

                <div className="flex flex-col">
                    <p className={`mb-2 ${eyebrow}`}>Where things stand</p>
                    <div className="grid flex-1 grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
                        {counts.map(([label, value, to, note]) => (
                            <Link
                                key={label}
                                to={to}
                                className="group flex flex-col justify-between border-t-2 border-t-transparent bg-card p-4 transition-colors hover:border-t-primary hover:bg-subtle/60 sm:p-5"
                            >
                                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
                                    {label}
                                </span>
                                <div className="mt-4 flex items-baseline justify-between gap-2">
                                    <span className="font-display text-4xl leading-none text-fg group-hover:text-link sm:text-[2.75rem]">
                                        {value}
                                    </span>
                                    <span className="truncate font-mono text-[10px] text-muted">
                                        {note}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom contextual visualizers: Application Pipeline + Recurring Gaps */}
            {(applications.length > 0 || gaps.length > 0) && (
                <div className="grid gap-6 border-t border-line pt-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
                    {applications.length > 0 && (
                        <div className="min-w-0">
                            <div className="mb-3 flex items-baseline justify-between">
                                <p className={eyebrow}>Application pipeline</p>
                                <Link to="/applications" className="inline-flex min-h-6 items-center font-mono text-[10px] uppercase tracking-[0.08em] text-link hover:underline">
                                    Open board →
                                </Link>
                            </div>
                            <div className="rounded-lg border border-line bg-card p-5">
                                <Pipeline applications={applications} />
                            </div>
                        </div>
                    )}

                    {gaps.length > 0 && (
                        <div className="min-w-0">
                            <div className="mb-3 flex items-baseline justify-between">
                                <p className={eyebrow}>Most asked, not shown</p>
                                <Link to="/skills" className="font-mono text-[10px] uppercase tracking-[0.08em] text-link hover:underline">
                                    View gaps →
                                </Link>
                            </div>
                            <ul className="space-y-3 rounded-lg border border-line bg-card p-5">
                                {gaps.slice(0, 4).map((gap) => (
                                    <li
                                        key={gap.key}
                                        className="grid grid-cols-[7.5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm"
                                    >
                                        <span className="truncate font-medium text-fg">{gap.name}</span>
                                        <span aria-hidden="true" className="h-2 rounded-[2px] bg-subtle">
                                            <span
                                                className="hatched block h-2 rounded-[2px]"
                                                style={{ width: `${(gap.reports / most) * 100}%` }}
                                            />
                                        </span>
                                        <span className="font-mono text-[10px] text-muted">
                                            {gap.reports} {gap.reports === 1 ? "rep" : "reps"}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </section>
    )
}

export default Overview

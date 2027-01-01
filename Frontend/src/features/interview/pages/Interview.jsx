import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { motion as Motion } from "framer-motion"
import { ArrowLeft, BookmarkPlus, ChevronDown, Download, Mic } from "lucide-react"
import { useInterview } from "../hooks/useInterview"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { EASE_ARCHITECT } from "../../../ui/motion"
import PageHeader from "../../../ui/PageHeader"
import { createSession } from "../../practice/services/practice.api"
import { deleteInterviewReport } from "../services/interview.api"
import ResumeTips from "../components/ResumeTips"
import ScoreBreakdown from "../components/ScoreBreakdown"
import ScoreSummary, { GapList } from "../components/ScoreSummary"
import { bySeverity } from "../gaps"
import { Alert, ErrorState, Loading } from "../../../ui/Status"
import { eyebrow, panel, primary, secondary } from "../../../ui/styles"

const TABS = [
    { id: "overview", label: "Overview" },
    { id: "questions", label: "Questions" },
    { id: "roadmap", label: "Roadmap" },
    { id: "tips", label: "Resume tips" },
]

const QuestionCard = ({ item, index }) => {
    const [open, setOpen] = useState(false)

    return (
        <li className="border-b border-line last:border-none">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="group flex w-full cursor-pointer items-start gap-4 py-4 text-left"
            >
                <span className="w-7 shrink-0 font-mono text-xs leading-6 text-muted">
                    {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 break-words text-sm font-medium leading-relaxed text-fg group-hover:text-link">
                    {item.question}
                </span>
                <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${
                        open ? "rotate-180 text-link" : ""
                    }`}
                    aria-hidden="true"
                />
            </button>

            {open && (
                <div className="space-y-3 pb-5 sm:pl-11">
                    <div className="rounded-r-md border-l-2 border-primary bg-accent-soft/25 py-3 pl-4 pr-4">
                        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-link">
                            Why it is asked
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-fg-soft">{item.intention}</p>
                    </div>
                    <div className="rounded-r-md border-l-2 border-fg-soft bg-page py-3 pl-4 pr-4">
                        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
                            Model answer
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-fg-soft">{item.answer}</p>
                    </div>
                </div>
            )}
        </li>
    )
}

const Questions = ({ report }) => {
    const [kind, setKind] = useState("technical")
    const kinds = [
        { id: "technical", label: "Technical", items: report.technicalQuestions ?? [] },
        { id: "behavioral", label: "Behavioural", items: report.behavioralQuestions ?? [] },
    ]
    const shown = kinds.find((k) => k.id === kind)

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
                    <p className={eyebrow}>Interview bank</p>
                    <h2 className="mt-0.5 font-display text-2xl text-fg">{shown.label} questions</h2>
                </div>
                <div className="flex rounded-md border border-line bg-page p-1">
                    {kinds.map((k) => (
                        <button
                            key={k.id}
                            type="button"
                            onClick={() => setKind(k.id)}
                            aria-pressed={kind === k.id}
                            className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-xs font-medium transition-colors ${
                                kind === k.id
                                    ? "bg-primary text-on-primary"
                                    : "text-muted hover:text-fg"
                            }`}
                        >
                            {k.label}
                        </button>
                    ))}
                </div>
            </div>
            <p className="mt-3 font-mono text-[11px] text-muted">{shown.items.length} questions</p>
            <ul className="mt-2">
                {shown.items.map((item, index) => (
                    <QuestionCard key={`${kind}-${index}`} item={item} index={index} />
                ))}
            </ul>
        </>
    )
}

const RoadmapDay = ({ day, done, onToggle }) => (
    <li className="grid gap-3 border-b border-line py-5 last:border-none sm:grid-cols-[5.5rem_minmax(0,1fr)]">
        <div>
            <span
                className={`inline-block rounded-[3px] px-2 py-0.5 font-mono text-[11px] font-medium ${
                    done ? "bg-accent-soft text-link" : "bg-subtle text-muted"
                }`}
            >
                Day {day.day}
            </span>
        </div>
        <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className={`break-words text-base font-semibold ${done ? "text-muted line-through" : "text-fg"}`}>
                    {day.focus}
                </h3>
                <label className="flex w-fit shrink-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-page px-2.5 py-1 text-xs font-medium text-fg-soft hover:border-line-strong">
                    <input
                        type="checkbox"
                        checked={done}
                        onChange={(e) => onToggle(e.target.checked)}
                        className="h-3.5 w-3.5 accent-primary"
                    />
                    Day {day.day} done
                </label>
            </div>

            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-fg-soft">
                {day.tasks.map((task, i) => (
                    <li key={i}>{task}</li>
                ))}
            </ul>
        </div>
    </li>
)

const Interview = () => {
    const { interviewId } = useParams()
    const {
        report,
        getReportById,
        loading,
        getResumePdf,
        loadError,
        downloading,
        downloadError,
        progressError,
        tickDay,
    } = useInterview()

    useSeo({
        title: "Analysis result",
        description: "Your match score, interview questions and preparation plan.",
        canonicalPath: `/interview/${interviewId}`,
        robots: "noindex,nofollow",
    })

    const navigate = useNavigate()
    const [deleteError, setDeleteError] = useState("")
    const [starting, setStarting] = useState(false)
    const [practiceError, setPracticeError] = useState("")
    const [activeTab, setActiveTab] = useState("overview")

    const practise = async () => {
        setStarting(true)
        setPracticeError("")
        try {
            const { session } = await createSession({ reportId: interviewId })
            navigate(`/practice/${session._id}`)
        } catch (error) {
            setPracticeError(error.response?.data?.message || "Could not start practice. Please try again.")
            setStarting(false)
        }
    }

    const deleteReport = async () => {
        setDeleteError("")
        try {
            await deleteInterviewReport(interviewId)
            navigate("/reports")
        } catch (error) {
            setDeleteError(error.response?.data?.message || "Could not delete the report. Please try again.")
        }
    }

    if (loadError && !loading) {
        return (
            <ErrorState title={loadError} onRetry={() => getReportById(interviewId)}>
                <Link to="/reports" className={secondary}>
                    All reports
                </Link>
            </ErrorState>
        )
    }

    if (loading || report?._id !== interviewId) {
        return <Loading title="Loading your report..." />
    }

    const gaps = bySeverity(report.skillGaps)
    const doneCount = report.completedDays?.length ?? 0
    const totalDays = report.preparationPlan?.length ?? 0

    return (
        <>
            <Link
                to="/reports"
                className="mb-3 inline-flex min-h-6 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted transition-colors hover:text-link"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                All reports
            </Link>

            <PageHeader eyebrow="Proof Dossier" title={report.title} />

            <div className="-mt-3 mb-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <button type="button" onClick={() => getResumePdf(interviewId)} disabled={downloading} className={primary}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {downloading ? "Preparing PDF..." : "Download Resume PDF"}
                </button>
                <button type="button" onClick={practise} disabled={starting} className={secondary}>
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    Practise these questions
                </button>
                <Link
                    to="/applications"
                    state={{
                        prefill: {
                            jobTitle: report.title,
                            jobDescription: report.jobDescription,
                            reportId: report._id,
                            resumeId: report.resumeId,
                        },
                    }}
                    className={secondary}
                >
                    <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                    Track this job
                </Link>
                <ConfirmButton
                    label="Delete report"
                    question="Delete this report?"
                    onConfirm={deleteReport}
                    className="min-h-8 justify-center sm:ml-auto"
                />
            </div>

            <Alert message={downloadError || practiceError || deleteError} className="mb-5" />

            <ScoreSummary
                report={report}
                onShowGaps={() => setActiveTab("overview")}
                onShowRoadmap={() => setActiveTab("roadmap")}
            />

            <div className="mb-5 grid grid-cols-4 border-b border-line sm:flex sm:gap-2">
                {TABS.map((tab) => {
                    const active = activeTab === tab.id
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            aria-pressed={active}
                            className={`relative -mb-px min-w-0 cursor-pointer px-1 py-3 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                                active ? "text-fg" : "text-muted hover:text-fg"
                            }`}
                        >
                            {tab.label}
                            {active && (
                                <Motion.span
                                    layoutId="report-tab-indicator"
                                    transition={{ duration: 0.24, ease: EASE_ARCHITECT }}
                                    className="absolute inset-x-0 bottom-0 h-[2.5px] bg-primary"
                                />
                            )}
                        </button>
                    )
                })}
            </div>

            <div className={panel}>
                {activeTab === "overview" && (
                    <>
                        <ScoreBreakdown report={report} />
                        {gaps.length > 0 && (
                            <section aria-labelledby="gaps-heading" className="mt-9 border-t border-line pt-6">
                                <p className={eyebrow}>Prioritized</p>
                                <h2 id="gaps-heading" className="mb-3 mt-0.5 font-display text-2xl text-fg">
                                    All skill gaps ({gaps.length})
                                </h2>
                                <GapList gaps={gaps} />
                            </section>
                        )}
                    </>
                )}

                {activeTab === "questions" && <Questions key={report._id} report={report} />}

                {activeTab === "roadmap" && (
                    <>
                        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
                            <div>
                                <p className={eyebrow}>Study sequence</p>
                                <h2 className="mt-0.5 font-display text-2xl text-fg">Preparation roadmap</h2>
                            </div>
                            <span className="font-mono text-xs text-muted">
                                {doneCount} of {totalDays} days done
                            </span>
                        </div>
                        {totalDays > 0 && (
                            <div aria-hidden="true" className="mt-4 h-1.5 rounded-[2px] bg-subtle">
                                <div
                                    className="h-1.5 rounded-[2px] bg-primary transition-all duration-300"
                                    style={{ width: `${(doneCount / totalDays) * 100}%` }}
                                />
                            </div>
                        )}
                        <Alert message={progressError} className="mt-4" />
                        <ul className="mt-2">
                            {report.preparationPlan?.map((day) => (
                                <RoadmapDay
                                    key={day.day}
                                    day={day}
                                    done={report.completedDays?.includes(day.day) ?? false}
                                    onToggle={(done) => tickDay(report._id, day.day, done)}
                                />
                            ))}
                        </ul>
                    </>
                )}

                {activeTab === "tips" && <ResumeTips key={report._id} report={report} />}
            </div>
        </>
    )
}

export default Interview

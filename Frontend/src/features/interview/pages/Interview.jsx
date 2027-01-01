import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { useInterview } from "../hooks/useInterview"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import PageHeader from "../../../ui/PageHeader"
import { createSession } from "../../practice/services/practice.api"
import { deleteInterviewReport } from "../services/interview.api"
import ResumeTips from "../components/ResumeTips"
import ScoreBreakdown from "../components/ScoreBreakdown"
import ScoreSummary, { GapList } from "../components/ScoreSummary"
import { bySeverity } from "../gaps"
import { Alert, ErrorState, Loading } from "../../../ui/Status"
import { panel, primary } from "../../../ui/styles"

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "questions", label: "Questions" },
  { id: "roadmap", label: "Roadmap" },
  { id: "tips", label: "Resume tips" },
]

const secondary =
  "cursor-pointer rounded-xl border border-line-strong px-5 py-2.5 text-center text-sm font-semibold text-fg-soft hover:border-primary hover:text-fg disabled:cursor-wait disabled:opacity-60"

const toggle = (active) =>
  `cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition ${
    active ? "bg-primary text-white" : "text-muted hover:bg-subtle hover:text-fg"
  }`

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
        <span className="rounded-lg bg-subtle px-2 py-1 text-xs font-semibold text-muted">Q{index + 1}</span>
        <span className="min-w-0 flex-1 break-words text-sm leading-relaxed group-hover:text-link">{item.question}</span>
        <span aria-hidden className={`material-symbols-outlined text-muted transition ${open ? "rotate-180" : ""}`}>
          expand_more
        </span>
      </button>

      {open && (
        <div className="space-y-4 pb-5 sm:pl-14">
          <div className="border-l-2 border-primary pl-4">
            <p className="text-xs font-semibold text-link">Why it is asked</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{item.intention}</p>
          </div>
          <div className="border-l-2 border-success pl-4">
            <p className="text-xs font-semibold text-success">Model answer</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{item.answer}</p>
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{shown.label} questions</h2>
        <div className="flex gap-1">
          {kinds.map((k) => (
            <button key={k.id} type="button" onClick={() => setKind(k.id)} aria-pressed={kind === k.id} className={toggle(kind === k.id)}>
              {k.label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">{shown.items.length} questions</p>
      <ul className="mt-2">
        {shown.items.map((item, index) => (
          <QuestionCard key={`${kind}-${index}`} item={item} index={index} />
        ))}
      </ul>
    </>
  )
}

const RoadmapDay = ({ day, done, onToggle }) => (
  <li className="border-b border-line py-5 last:border-none">
    <h3 className="break-words font-semibold">
      <span className="mr-2 text-muted">Day {day.day}</span>
      {day.focus}
    </h3>

    <label className="mt-2 flex w-fit cursor-pointer items-center gap-2 py-1 text-sm text-fg-soft">
      <input type="checkbox" checked={done} onChange={(e) => onToggle(e.target.checked)} className="h-4 w-4 accent-primary" />
      Day {day.day} done
    </label>

    <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
      {day.tasks.map((task, i) => (
        <li key={i}>{task}</li>
      ))}
    </ul>
  </li>
)

const Interview = () => {
  const { interviewId } =
    useParams()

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
    description:
      "Your match score, interview questions and preparation plan.",
    canonicalPath: `/interview/${interviewId}`,
    robots:
      "noindex,nofollow",
  })

  const navigate = useNavigate()
  const [deleteError, setDeleteError] = useState("")

  const [starting, setStarting] = useState(false)
  const [practiceError, setPracticeError] = useState("")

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

  const [activeTab, setActiveTab] =
    useState("overview")

  if (loadError && !loading) {
    return (
      <ErrorState title={loadError} onRetry={() => getReportById(interviewId)}>
        <Link to="/reports" className="rounded-xl border border-line-strong px-5 py-2.5 text-sm text-fg-soft hover:text-fg">
          All reports
        </Link>
      </ErrorState>
    )
  }

  // Never show a previously opened report under this address.
  if (loading || report?._id !== interviewId) {
    return <Loading title="Loading your report..." />
  }

  const gaps = bySeverity(report.skillGaps)

  return (
    <>
      <Link to="/reports" className="mb-3 inline-flex min-h-6 items-center gap-1 text-sm text-muted hover:text-link">
        <span aria-hidden className="material-symbols-outlined text-[16px]">arrow_back</span>
        All reports
      </Link>

      <PageHeader title={report.title} />

      <div className="-mt-4 mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button type="button" onClick={() => getResumePdf(interviewId)} disabled={downloading} className={primary}>
          {downloading ? "Preparing PDF..." : "Download Resume PDF"}
        </button>
        <button type="button" onClick={practise} disabled={starting} className={secondary}>
          Practise these questions
        </button>
        <Link
          to="/applications"
          state={{ prefill: { jobTitle: report.title, jobDescription: report.jobDescription, reportId: report._id, resumeId: report.resumeId } }}
          className={secondary}
        >
          Track this job
        </Link>
        <ConfirmButton label="Delete report" question="Delete this report?" onConfirm={deleteReport} className="min-h-6 justify-center sm:ml-auto" />
      </div>
      <Alert message={downloadError || practiceError || deleteError} className="mb-6" />

      <ScoreSummary report={report} onShowGaps={() => setActiveTab("overview")} onShowRoadmap={() => setActiveTab("roadmap")} />

      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-line bg-card p-1 sm:grid-cols-4 lg:max-w-xl">
        {TABS.map((tab) => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} aria-pressed={activeTab === tab.id} className={toggle(activeTab === tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className={panel}>
        {activeTab === "overview" && (
          <>
            <ScoreBreakdown report={report} />
            {gaps.length > 0 && (
              <section aria-labelledby="gaps-heading" className="mt-8">
                <h2 id="gaps-heading" className="mb-3 text-lg font-semibold">All skill gaps ({gaps.length})</h2>
                <GapList gaps={gaps} />
              </section>
            )}
          </>
        )}

        {activeTab === "questions" && <Questions key={report._id} report={report} />}

        {activeTab === "roadmap" && (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">Preparation roadmap</h2>
              <span className="text-sm text-muted">
                {report.completedDays?.length ?? 0} of {report.preparationPlan?.length ?? 0} days done
              </span>
            </div>
            <Alert message={progressError} className="mt-4" />
            <ul>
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

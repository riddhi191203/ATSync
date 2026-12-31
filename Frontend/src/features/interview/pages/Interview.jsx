import React, { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { useInterview } from "../hooks/useInterview"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { createSession } from "../../practice/services/practice.api"
import { deleteInterviewReport } from "../services/interview.api"
import ResumeTips from "../components/ResumeTips"
import NextStepsCard from "../components/NextStepsCard"
import ScoreBreakdown from "../components/ScoreBreakdown"
import { Alert, ErrorState, Loading } from "../../../ui/Status"

const NAV_ITEMS = [
  {
    id: "technical",
    label: "Technical",
    icon: "code",
  },
  {
    id: "behavioral",
    label: "Behavioral",
    icon: "forum",
  },
  {
    id: "roadmap",
    label: "Roadmap",
    icon: "route",
  },
  {
    id: "tips",
    label: "Resume tips",
    icon: "edit_note",
  },
]

const scoreTheme = (score) => {
  if (score >= 80)
    return {
      ring: "#10b981",
      badge:
        "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20",
      text: "Strong Role Compatibility",
    }

  if (score >= 60)
    return {
      ring: "#fbbf24",
      badge:
        "bg-amber-500/10 text-amber-300 border border-amber-500/20",
      text: "Good Potential With Improvements",
    }

  return {
    ring: "#f43f5e",
    badge:
      "bg-rose-500/10 text-rose-300 border border-rose-500/20",
      text: "More Preparation Required",
    }
}

const QuestionCard = ({
  item,
  index,
}) => {
  const [open, setOpen] =
    useState(false)

  return (
    <div className="border-b border-slate-800 last:border-none">
      <button
        onClick={() =>
          setOpen(!open)
        }
        className="group flex w-full items-start gap-4 py-5 text-left transition"
      >
        <span className="rounded-lg border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-sky-300">
          Q{index + 1}
        </span>

        <p className="flex-1 text-[15px] leading-relaxed text-slate-100 transition group-hover:text-white">
          {item.question}
        </p>

        <span
          className={`material-symbols-outlined text-slate-500 transition ${
            open
              ? "rotate-180 text-sky-400"
              : ""
          }`}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div className="space-y-5 pb-6 pl-4 sm:pl-14">
          <div className="border-l-2 border-violet-500 pl-4">
            <span className="mb-1 block text-[10px] uppercase tracking-widest text-violet-300">
              Intention
            </span>

            <p className="text-sm leading-relaxed text-slate-400">
              {item.intention}
            </p>
          </div>

          <div className="border-l-2 border-emerald-500 pl-4">
            <span className="mb-1 block text-[10px] uppercase tracking-widest text-emerald-300">
              Model Answer
            </span>

            <p className="text-sm leading-relaxed text-slate-400">
              {item.answer}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

const RoadmapDay = ({
  day,
  done,
  onToggle,
}) => (
  <div className="relative pl-8">
    <div className="absolute left-0 top-2 h-3.5 w-3.5 rounded-full border-2 border-sky-500 bg-[#020617]" />

    <div className="absolute left-[7px] top-5 bottom-0 w-px bg-gradient-to-b from-sky-500 to-transparent" />

    <div className="pb-10">
      <div className="mb-4 flex items-center gap-3">
        <span className="rounded-lg border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[10px] uppercase tracking-widest text-sky-300">
          Day {day.day}
        </span>

        <h3 className="text-xl font-bold text-white">
          {day.focus}
        </h3>
      </div>

      <label className="mb-4 flex w-fit cursor-pointer items-center gap-2 text-sm text-slate-300">
        <input type="checkbox" checked={done} onChange={(e) => onToggle(e.target.checked)} className="h-4 w-4 accent-sky-500" />
        Day {day.day} done
      </label>

      <ul className="space-y-3">
        {day.tasks.map(
          (task, i) => (
            <li
              key={i}
              className="flex items-start gap-3"
            >
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-400"></span>

              <span className="text-sm leading-relaxed text-slate-400">
                {task}
              </span>
            </li>
          )
        )}
      </ul>
    </div>
  </div>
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
    title: "Interview Dashboard",
    description:
      "ATSync interview preparation dashboard with AI-generated interview questions and roadmap.",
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
    useState("technical")

  if (loadError && !loading) {
    return (
      <ErrorState title={loadError} onRetry={() => getReportById(interviewId)}>
        <Link to="/reports" className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm text-slate-300 hover:text-white">
          All reports
        </Link>
      </ErrorState>
    )
  }

  // Never show a previously opened report under this address.
  if (loading || report?._id !== interviewId) {
    return <Loading title="ATSync AI is preparing your interview dashboard..." text="Generating questions, skill gaps and roadmap." />
  }

  const score =
    scoreTheme(
      report.matchScore
    )

  const sections = {
    technical:
      report.technicalQuestions,
    behavioral:
      report.behavioralQuestions,
  }

  return (
    <>
        {/* HEADER */}
        <section className="mb-12">
          <div className="mb-5 flex items-center gap-3">
            <Link
              to="/reports"
              className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 transition hover:text-sky-300"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              All reports
            </Link>

            <span className="text-xs uppercase tracking-[0.2em] text-sky-400">
              / Interview Dashboard
            </span>

            <div className="h-px flex-1 bg-slate-800"></div>
          </div>

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight tracking-tight">
                {
                  report.title
                }
              </h1>

              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
                AI-generated interview questions, preparation roadmap,
                and ATS insights for your target role.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:max-w-xs">
              <button
                onClick={() => getResumePdf(interviewId)}
                disabled={downloading}
                className="w-full rounded-2xl bg-sky-500 px-6 py-4 font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:bg-sky-400 cursor-pointer disabled:cursor-wait disabled:opacity-70"
              >
                {downloading ? "Preparing PDF..." : "Download Resume PDF"}
              </button>
              <Alert message={downloadError} />
              <button
                type="button"
                onClick={practise}
                disabled={starting}
                className="w-full cursor-pointer rounded-2xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-200 hover:border-sky-500 hover:text-white disabled:cursor-wait disabled:opacity-60"
              >
                Practise these questions
              </button>
              <Alert message={practiceError} />
              <Link
                to="/applications"
                state={{ prefill: { jobTitle: report.title, jobDescription: report.jobDescription, reportId: report._id, resumeId: report.resumeId } }}
                className="w-full rounded-2xl border border-slate-700 px-6 py-3 text-center text-sm font-semibold text-slate-200 hover:border-sky-500 hover:text-white"
              >
                Track this job
              </Link>
              <ConfirmButton label="Delete report" question="Delete this report?" onConfirm={deleteReport} className="justify-center" />
              <Alert message={deleteError} />
            </div>
          </div>
        </section>

        {/* Mobile Match Score */}
        <div className="mb-8 lg:hidden">
          <section className="overflow-hidden rounded-[32px] border border-slate-800 bg-[#071226] p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-2xl font-black tracking-tight text-white">
                Match Score
              </h3>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10">
              <div className="relative flex h-[140px] w-[140px] shrink-0 items-center justify-center">
                <svg viewBox="0 0 100 100" className="-rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#1e293b" strokeWidth="7" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke={score.ring} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(report.matchScore / 100) * 264} 264`} />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex items-start">
                    <span className="text-[36px] font-black leading-none tracking-tight text-white">{report.matchScore}</span>
                    <span className="mt-0.5 text-[20px] font-bold text-white">%</span>
                  </div>
                </div>
              </div>

              <div className={`w-full rounded-[24px] border px-5 py-4 ${score.badge}`}>
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-black/10">
                    <span className="material-symbols-outlined text-[24px]">trending_up</span>
                  </div>
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <p className="mb-1 text-[9px] uppercase tracking-[0.3em] opacity-60">Verdict</p>
                    <h4 className="text-[16px] sm:text-[18px] font-semibold leading-snug break-words">{score.text}</h4>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Section tabs */}
        <div className="mb-6 flex overflow-x-auto rounded-2xl bg-[#0f172a] p-1.5 border border-slate-800 scrollbar-none lg:max-w-xl">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              aria-pressed={activeTab === item.id}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* LAYOUT */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
          {/* MAIN */}
          <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6 shadow-2xl">
            {activeTab === "tips" ? (
              <ResumeTips key={report._id} report={report} />
            ) : activeTab !==
            "roadmap" ? (
              <>
                <div className="mb-8 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">
                    {activeTab.charAt(
                      0
                    ).toUpperCase() +
                      activeTab.slice(
                        1
                      )}{" "}
                    Questions
                  </h2>

                  <span className="text-sm text-slate-500">
                    {
                      sections[
                        activeTab
                      ]
                        ?.length
                    }{" "}
                    Questions
                  </span>
                </div>

                <div>
                  {sections[
                    activeTab
                  ]?.map(
                    (
                      item,
                      index
                    ) => (
                      <QuestionCard
                        key={
                          index
                        }
                        item={
                          item
                        }
                        index={
                          index
                        }
                      />
                    )
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="mb-8 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">
                    Preparation Roadmap
                  </h2>

                  <span className="text-sm text-slate-500">
                    {report.completedDays?.length ?? 0} of {report.preparationPlan?.length ?? 0} days done
                  </span>
                </div>

                <Alert message={progressError} className="mb-6" />

                <div>
                  {report.preparationPlan?.map(
                    (
                      day
                    ) => (
                      <RoadmapDay
                        key={day.day}
                        day={day}
                        done={report.completedDays?.includes(day.day) ?? false}
                        onToggle={(done) => tickDay(report._id, day.day, done)}
                      />
                    )
                  )}
                </div>
              </>
            )}
          </div>

          {/* SIDEBAR */}
          <aside className="space-y-8">
            {/* MATCH SCORE */}
            <section className="overflow-hidden rounded-[32px] border border-slate-800 bg-[#071226] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
              {/* HEADER */}
              <div className="mb-8 flex items-center justify-between">
                <h3 className="text-3xl font-black tracking-tight text-white">
                  Match Score
                </h3>

              </div>

              {/* BODY */}
              <div className="flex flex-col items-center gap-8">
                {/* SCORE CIRCLE */}
                <div className="relative flex h-[190px] w-[190px] items-center justify-center">
                  <svg
                    viewBox="0 0 100 100"
                    className="-rotate-90"
                  >
                    {/* BG */}
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="7"
                    />

                    {/* PROGRESS */}
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke={
                        score.ring
                      }
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={`${
                        (report.matchScore /
                          100) *
                        264
                      } 264`}
                    />
                  </svg>

                  {/* TEXT */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex items-start">
                      <span className="text-[50px] font-black leading-none tracking-tight text-white">
                        {
                          report.matchScore
                        }
                      </span>

                      <span className="mt-1 text-[28px] font-bold text-white">
                        %
                      </span>
                    </div>
                  </div>
                </div>

                {/* AI CARD */}
                <div
                  className={`w-full rounded-[30px] border px-6 py-6 ${score.badge}`}
                >
                  <div className="flex items-center gap-5">
                    {/* ICON */}
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-black/10">
                      <span className="material-symbols-outlined text-[32px]">
                        trending_up
                      </span>
                    </div>

                    {/* CONTENT */}
                    <div className="min-w-0 flex-1 overflow-hidden">
                      <p className="mb-2 text-[11px] uppercase tracking-[0.3em] opacity-60">
                        Verdict
                      </p>

                      <h4 className="break-words text-[20px] font-semibold leading-snug lg:text-[22px]">
                        {score.text}
                      </h4>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <ScoreBreakdown report={report} />

            {/* SKILL GAPS */}
            <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">
                  Skill Gaps
                </h3>

                <span className="text-sm text-slate-500">
                  {
                    report
                      .skillGaps
                      ?.length
                  }{" "}
                  Gaps
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {report.skillGaps?.map(
                  (
                    gap,
                    i
                  ) => (
                    <span
                      key={
                        i
                      }
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300"
                    >
                      {
                        gap.skill
                      }
                    </span>
                  )
                )}
              </div>
            </section>

            <NextStepsCard
              report={report}
              onOpenRoadmap={() => setActiveTab("roadmap")}
            />
          </aside>
        </div>
    </>
  )
}

export default Interview
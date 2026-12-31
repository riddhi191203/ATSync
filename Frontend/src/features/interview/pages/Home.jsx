import React, { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"
import { useInterview } from "../hooks/useInterview"
import { useSeo } from "../../../shared/seo/useSeo"
import { listResumes } from "../../resumes/services/resumes.api"
import ProgressCard from "../components/ProgressCard"
import Overview from "../../dashboard/Overview"
import { Alert, Loading } from "../../../ui/Status"

const MAX_RESUME_BYTES = 5 * 1024 * 1024
const RECENT_LIMIT = 5
// Same limits as Backend/src/utils/resumeInput.js
const MAX_JOB_CHARS = 10000
const MAX_SUMMARY_CHARS = 5000

const Home = () => {
  useSeo({
    title: "ATSync Dashboard",
    description:
      "AI-powered ATS resume analysis, interview preparation, and skill-gap detection platform.",
    canonicalPath: "/",
    keywords: [
      "ATSync",
      "AI resume analyser",
      "ATS score",
      "resume analysis",
      "interview prep",
    ],
    robots: "index,follow",
    ogType: "website",
  })

  const navigate = useNavigate()

  const { loading, generateReport, reports, listError } =
    useInterview()

  const [resumeFile, setResumeFile] = useState(null)

  const [jobDescription, setJobDescription] =
    useState("")

  const [selfDescription, setSelfDescription] =
    useState("")

  const [searchQuery, setSearchQuery] = useState("")

  const [savedResumes, setSavedResumes] = useState([])
  const [resumeId, setResumeId] = useState("")

  useEffect(() => {
    // Without the library the upload below still works, so a failure is not fatal.
    listResumes()
      .then((data) => setSavedResumes(data.resumes))
      .catch((error) => console.log(error))
  }, [])

  const [submitError, setSubmitError] = useState("")

  const filteredReports = (reports || []).filter(
    (report) => {
      const query = searchQuery.trim().toLowerCase()

      if (!query) return true

      return (
        report?.title
          ?.toLowerCase()
          .includes(query) ||
        report?.company
          ?.toLowerCase()
          .includes(query)
      )
    }
  )

  const chooseResume = (file) => {
    if (!file) return

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf")

    if (!isPdf) {
      setSubmitError("Only PDF resumes are supported.")
      return
    }

    if (file.size > MAX_RESUME_BYTES) {
      setSubmitError("That PDF is larger than 5 MB.")
      return
    }

    setSubmitError("")
    setResumeId("")
    setResumeFile(file)
  }

  const handleGenerateReport = async () => {
    setSubmitError("")

    if (!jobDescription.trim()) {
      setSubmitError(
        "Job description is required."
      )
      return
    }

    if (jobDescription.length > MAX_JOB_CHARS) {
      setSubmitError("The job description is too long. Please shorten it.")
      return
    }

    if (selfDescription.length > MAX_SUMMARY_CHARS) {
      setSubmitError("Your summary is too long. Please shorten it.")
      return
    }

    if (
      !resumeFile &&
      !resumeId &&
      !selfDescription.trim()
    ) {
      setSubmitError(
        "Upload a resume or provide a candidate summary."
      )
      return
    }

    try {
      const data = await generateReport({
        jobDescription,
        selfDescription,
        resumeFile,
        resumeId,
      })

      if (data?._id) {
        navigate(`/interview/${data._id}`)
      }
    } catch (error) {
      setSubmitError(
        error.message ||
          "Unable to generate report."
      )
    }
  }

  if (loading) {
    return <Loading title="ATSync AI is analyzing your resume..." text="Generating ATS score and interview insights." />
  }

  return (
    <>
      {!listError && <Overview reports={reports || []} resumeCount={savedResumes.length} />}

      {/* Main */}
        {/* Hero */}
        <section className="mb-12">
          <div className="mb-4 flex items-center gap-3">
            <span className="text-sm font-semibold uppercase tracking-widest text-sky-400">
              ATSync Dashboard
            </span>

            <div className="h-px flex-1 bg-slate-800"></div>
          </div>

          <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-4xl xs:text-4xl font-black leading-tight tracking-tight text-white md:text-4xl">
                Analyze Your <br />
                Resume With AI.
              </h1>

              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
                Get ATS scores,
                skill-gap analysis,
                interview preparation,
                and AI-powered career
                insights instantly.
              </p>
            </div>

            <ProgressCard reports={reports} />
          </div>
        </section>

        {/* Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Left */}
          <div>
            {/* Job Description */}
            <section className="mb-8 rounded-2xl border border-slate-800 bg-[#0f172a] p-6 shadow-xl shadow-black/20">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">
                  Job Description
                </h2>

                <span className="rounded-full bg-sky-500/10 px-3 py-1 text-xs font-bold uppercase text-sky-400">
                  Required
                </span>
              </div>

              <textarea
                rows={6}
                value={jobDescription}
                onChange={(e) =>
                  setJobDescription(
                    e.target.value
                  )
                }
                placeholder="Paste job description here..."
                className="w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500"
              />

              <div className="mt-3 flex justify-between text-xs text-slate-500">
                <span>
                  Plain text supported
                </span>

                <span className={jobDescription.length > MAX_JOB_CHARS ? "font-semibold text-rose-400" : ""}>
                  {jobDescription.length} / {MAX_JOB_CHARS} chars
                </span>
              </div>
            </section>

            {/* Resume */}
            <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6 shadow-xl shadow-black/20">
              <h2 className="mb-4 text-lg font-semibold text-white">
                Your Resume
              </h2>

              {savedResumes.length > 0 && (
                <label className="mb-4 block text-sm text-slate-300">
                  Use a saved resume
                  <select
                    value={resumeId}
                    onChange={(e) => {
                      setResumeId(e.target.value)
                      if (e.target.value) setResumeFile(null)
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
                  >
                    <option value="">None: upload a file below</option>
                    {savedResumes.map((resume) => (
                      <option key={resume._id} value={resume._id}>{resume.name}</option>
                    ))}
                  </select>
                </label>
              )}

              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  chooseResume(e.dataTransfer.files?.[0])
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-[#020617] p-6 sm:p-8 transition hover:border-sky-500 hover:bg-slate-900"
              >
                <span className="material-symbols-outlined mb-4 text-4xl text-sky-400">
                  {resumeFile ? "task" : "upload_file"}
                </span>

                <p className="max-w-full truncate font-semibold text-white">
                  {resumeFile ? resumeFile.name : "Upload or drop a PDF resume"}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {resumeFile
                    ? `${(resumeFile.size / 1024).toFixed(0)} KB - click to change`
                    : "PDF only • Max 5MB"}
                </p>

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    chooseResume(e.target.files?.[0])
                    e.target.value = ""
                  }}
                />
              </label>

              {resumeFile && (
                <button
                  type="button"
                  onClick={() => setResumeFile(null)}
                  className="mt-3 text-sm font-medium text-slate-400 transition hover:text-rose-400 cursor-pointer"
                >
                  Remove file
                </button>
              )}

              <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-800"></div>

                <span className="text-xs uppercase text-slate-500">
                  OR
                </span>

                <div className="h-px flex-1 bg-slate-800"></div>
              </div>

              <input
                type="text"
                value={selfDescription}
                onChange={(e) =>
                  setSelfDescription(
                    e.target.value
                  )
                }
                placeholder="Quick candidate summary..."
                className="w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500"
              />

              {submitError && (
                <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                  {submitError}
                </div>
              )}

              <button
                onClick={
                  handleGenerateReport
                }
                className="mt-6 w-full rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition-all duration-300 hover:bg-sky-400"
              >
                Analyze Resume →
              </button>
            </section>
          </div>

          {/* Sidebar */}
          <aside>
            <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5 shadow-xl shadow-black/20">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">
                  Recent Reports
                </h3>

                <span className="text-sm text-slate-500">
                  {Math.min(filteredReports.length, RECENT_LIMIT)} of {filteredReports.length}
                </span>
              </div>

              <input
                type="search"
                aria-label="Search reports"
                placeholder="Search reports..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="mb-4 w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-2 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500"
              />

              <Alert message={listError} className="mb-3" />

              <div className="space-y-2.5">
                {filteredReports.length >
                0 ? (
                  filteredReports.slice(0, RECENT_LIMIT).map(
                    (report) => (
                      <div
                        key={
                          report._id
                        }
                        onClick={() =>
                          navigate(
                            `/interview/${report._id}`
                          )
                        }
                        className="cursor-pointer rounded-xl border border-slate-800 bg-[#020617] p-3.5 transition hover:border-sky-500/60"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <h4 className="line-clamp-2 text-sm font-semibold leading-snug text-white">
                            {report.title ||
                              "Untitled"}
                          </h4>

                          <span className="rounded-full bg-sky-500/10 px-2 py-1 text-xs font-bold text-sky-400">
                            {report.matchScore ||
                              0}
                            %
                          </span>
                        </div>

                        <p className="text-xs text-slate-500">
                          {new Date(
                            report.createdAt
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    )
                  )
                ) : listError ? null : (
                  <div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-500">
                    No reports generated
                    yet.
                  </div>
                )}
              </div>

              {filteredReports.length > RECENT_LIMIT && (
                <Link
                  to="/reports"
                  className="mt-5 block rounded-xl border border-slate-700 py-3 text-center text-sm font-semibold text-sky-400 transition hover:border-sky-500 hover:bg-slate-900"
                >
                  View all {filteredReports.length} reports →
                </Link>
              )}
            </section>
          </aside>
        </div>
    </>
  )
}

export default Home
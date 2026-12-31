import React, { useState } from "react"
import { Link, useNavigate } from "react-router"
import { useInterview } from "../hooks/useInterview"
import { useAuth } from "../../auth/hooks/useAuth"
import { useSeo } from "../../../shared/seo/useSeo"
import ProgressCard from "../components/ProgressCard"
import Logo from "../../../shared/Logo"

const MAX_RESUME_BYTES = 5 * 1024 * 1024
const RECENT_LIMIT = 5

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

  const { user, handleLogout } = useAuth()

  const { loading, generateReport, reports, listError } =
    useInterview()

  const [resumeFile, setResumeFile] = useState(null)

  const [jobDescription, setJobDescription] =
    useState("")

  const [selfDescription, setSelfDescription] =
    useState("")

  const [searchQuery, setSearchQuery] = useState("")

  const [submitError, setSubmitError] = useState("")

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleScrollToReports = () => {
    setIsMobileMenuOpen(false)
    navigate("/reports")
  }

  const handleScrollToDashboard = () => {
    setIsMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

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

    if (
      !resumeFile &&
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
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#020617] px-6">
        <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-sky-500 border-t-transparent"></div>
          <div>
            <h1 className="text-xl sm:text-lg font-semibold text-white leading-snug">
              ATSync AI is analyzing your resume...
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Generating ATS score and interview insights.
            </p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-slate-800 bg-[#020617]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-10">
            <button
              onClick={handleScrollToDashboard}
              className="text-2xl font-bold tracking-tight text-white bg-transparent border-none cursor-pointer"
            >
              <Logo />
            </button>

            <div className="hidden items-center gap-6 md:flex">
              <button
                onClick={handleScrollToDashboard}
                className="text-sm font-semibold text-sky-400 cursor-pointer"
              >
                Dashboard
              </button>

              <button
                onClick={handleScrollToReports}
                className="text-sm text-slate-400 transition hover:text-white cursor-pointer"
              >
                Reports
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Search */}
            <input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
              className="hidden rounded-xl border border-slate-700 bg-[#0f172a] px-4 py-2 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 md:block"
            />

            {/* User */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 font-bold text-white">
                {user?.username?.[0] || "U"}
              </div>

              <button
                onClick={handleLogout}
                className="hidden rounded-xl border border-slate-700 bg-[#0f172a] px-4 py-2 text-sm text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white md:block"
              >
                Logout
              </button>
            </div>

            {/* Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-[#0f172a] text-slate-300 transition hover:border-slate-600 md:hidden cursor-pointer"
            >
              <span className="material-symbols-outlined">
                {isMobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="border-t border-slate-800 bg-[#020617] px-6 py-4 space-y-4 md:hidden animate-fade-up">
            {/* Mobile Search */}
            <div>
              <input
                type="text"
                placeholder="Search reports..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0f172a] px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500"
              />
            </div>

            {/* Mobile Nav Links */}
            <div className="flex flex-col gap-2">
              <button
                onClick={handleScrollToDashboard}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-sky-400 hover:bg-slate-800 w-full cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">dashboard</span>
                Dashboard
              </button>

              <button
                onClick={handleScrollToReports}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800 hover:text-white w-full cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">description</span>
                Reports
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-rose-400 hover:bg-rose-500/10 w-full cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                Logout ({user?.username})
              </button>
            </div>
          </div>
        )}</nav>

      {/* Main */}
      <main className="mx-auto max-w-7xl px-6 py-10">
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

                <span>
                  {
                    jobDescription.length
                  }{" "}
                  chars
                </span>
              </div>
            </section>

            {/* Resume */}
            <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6 shadow-xl shadow-black/20">
              <h2 className="mb-4 text-lg font-semibold text-white">
                Upload Resume
              </h2>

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

              {listError && (
                <p role="alert" className="mb-3 text-sm text-rose-300">{listError}</p>
              )}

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
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-800 py-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <span className="text-lg font-bold text-white">
            ATSync AI
          </span>

          <span className="text-sm text-slate-500">
            © 2026 ATSync AI
          </span>
        </div>
      </footer>
    </div>
  )
}

export default Home
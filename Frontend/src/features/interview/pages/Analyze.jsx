import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { ArrowRight, CheckCircle2, FileUp, Loader2, X } from "lucide-react"
import { useInterview } from "../hooks/useInterview"
import { listResumes } from "../../resumes/services/resumes.api"
import { useSeo } from "../../../shared/seo/useSeo"
import PageHeader from "../../../ui/PageHeader"
import { Alert } from "../../../ui/Status"
import { eyebrow, field, panel, primary } from "../../../ui/styles"

const MAX_RESUME_BYTES = 5 * 1024 * 1024
const MAX_JOB_CHARS = 10000
const MAX_SUMMARY_CHARS = 5000

const size = (bytes) =>
    bytes < 1024 * 1024
        ? `${Math.max(1, Math.round(bytes / 1024))} KB`
        : `${(bytes / 1024 / 1024).toFixed(1)} MB`

const FilePicker = ({ file, onChoose, onRemove }) => {
    const [dragging, setDragging] = useState(false)

    return (
        <>
            <label
                onDragOver={(e) => {
                    e.preventDefault()
                    setDragging(true)
                }}
                onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault()
                    setDragging(false)
                    onChoose(e.dataTransfer.files?.[0])
                }}
                className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-md border border-dashed px-5 py-8 text-center transition-colors focus-within:border-primary hover:border-primary hover:bg-accent-soft/25 ${
                    dragging ? "border-primary bg-accent-soft/50" : "border-line-strong bg-page/70"
                }`}
            >
                <span className="mb-1 flex h-10 w-10 items-center justify-center rounded-md border border-line bg-card text-link">
                    <FileUp className="h-5 w-5" strokeWidth={1.65} aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-fg">
                    {file ? "Choose a different PDF" : "Choose a PDF or drop it here"}
                </span>
                <span className="font-mono text-[11px] text-muted">PDF ONLY · MAX 5 MB</span>
                <input
                    type="file"
                    accept=".pdf,application/pdf"
                    className="sr-only"
                    onChange={(e) => {
                        onChoose(e.target.files?.[0])
                        e.target.value = ""
                    }}
                />
            </label>

            {file && (
                <p className="mt-3 flex items-center gap-3 rounded-md border border-primary/30 bg-accent-soft/60 px-3.5 py-2.5 text-sm">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-link" strokeWidth={2} aria-hidden="true" />
                    <span className="min-w-0 flex-1 break-all font-medium text-fg">{file.name}</span>
                    <span className="shrink-0 font-mono text-xs text-muted">{size(file.size)}</span>
                    <button
                        type="button"
                        onClick={onRemove}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-medium text-muted hover:text-danger"
                    >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                    </button>
                </p>
            )}
        </>
    )
}

const Analyze = () => {
    useSeo({
        title: "Resume analysis",
        description: "Compare your resume with a job description.",
        canonicalPath: "/analyze",
        robots: "noindex,nofollow",
    })

    const navigate = useNavigate()
    const { generateReport } = useInterview()

    const [jobDescription, setJobDescription] = useState("")
    const [selfDescription, setSelfDescription] = useState("")
    const [resumeFile, setResumeFile] = useState(null)
    const [resumeId, setResumeId] = useState(useLocation().state?.resumeId ?? "")
    const [savedResumes, setSavedResumes] = useState([])
    const [libraryError, setLibraryError] = useState("")
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)
    const [uploaded, setUploaded] = useState(null)

    const here = useRef(true)
    useEffect(() => {
        here.current = true
        return () => {
            here.current = false
        }
    }, [])

    useEffect(() => {
        listResumes()
            .then((data) => setSavedResumes(data.resumes))
            .catch(() => setLibraryError("Your saved resumes could not be loaded. You can still upload one."))
    }, [])

    const chooseResume = (file) => {
        if (!file) return
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
            return setError("Only PDF resumes are supported.")
        }
        if (file.size > MAX_RESUME_BYTES) return setError("That PDF is larger than 5 MB.")

        setError("")
        setResumeId("")
        setResumeFile(file)
    }

    const problem = () => {
        if (!jobDescription.trim()) return "Job description is required."
        if (jobDescription.length > MAX_JOB_CHARS) return "The job description is too long. Please shorten it."
        if (selfDescription.length > MAX_SUMMARY_CHARS) return "Your summary is too long. Please shorten it."
        if (!resumeFile && !resumeId && !selfDescription.trim()) {
            return "Upload a resume or provide a candidate summary."
        }
        return ""
    }

    const submit = async (event) => {
        event.preventDefault()
        const found = problem()
        setError(found)
        if (found) return

        setBusy(true)
        setUploaded(resumeFile ? 0 : null)
        try {
            const report = await generateReport({
                jobDescription,
                selfDescription,
                resumeFile,
                resumeId,
                onUploadProgress: ({ loaded, total }) =>
                    resumeFile && total && setUploaded(Math.round((loaded / total) * 100)),
            })
            if (here.current && report?._id) navigate(`/interview/${report._id}`)
        } catch (err) {
            setError(err.message || "Unable to generate report.")
        } finally {
            setBusy(false)
            setUploaded(null)
        }
    }

    const uploading = uploaded !== null && uploaded < 100
    const jobReady = jobDescription.trim().length > 0 && jobDescription.length <= MAX_JOB_CHARS
    const resumeReady = Boolean(resumeFile || resumeId || selfDescription.trim())

    return (
        <div>
            <PageHeader
                eyebrow="Intake Studio"
                title="Resume analysis"
                description="Pair one job description with your resume to produce a checkable match score, quoted evidence, skill gaps, interview questions and a roadmap."
            />

            <form onSubmit={submit} noValidate>
                <fieldset
                    disabled={busy}
                    className="grid min-w-0 items-stretch gap-6 disabled:opacity-65 lg:grid-cols-[1.08fr_0.92fr]"
                >
                    {/* Left Sheet: Job Brief */}
                    <section className={`${panel} flex flex-col !p-0 overflow-hidden`}>
                        <div className="flex items-center justify-between border-b border-line bg-subtle/50 px-5 py-3">
                            <span className={eyebrow}>01 · Job Brief</span>
                            <span
                                className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                                    jobReady ? "text-link" : "text-muted"
                                }`}
                            >
                                {jobReady ? "Ready" : "Required"}
                            </span>
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                            <label className="flex flex-1 flex-col text-sm font-medium text-fg">
                                Job description
                                <textarea
                                    rows={16}
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                    placeholder="Paste job description here..."
                                    className={`mt-2 flex-1 resize-y leading-relaxed font-normal ${field}`}
                                />
                            </label>
                            <div className="mt-2.5 flex items-center justify-between font-mono text-[11px]">
                                <span className="text-muted">Include required &amp; preferred skills</span>
                                <span
                                    className={
                                        jobDescription.length > MAX_JOB_CHARS
                                            ? "font-semibold text-danger"
                                            : "text-muted"
                                    }
                                >
                                    {jobDescription.length.toLocaleString()} / {MAX_JOB_CHARS.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Right Sheet: Candidate Source */}
                    <section className={`${panel} flex flex-col !p-0 overflow-hidden`}>
                        <div className="flex items-center justify-between border-b border-line bg-subtle/50 px-5 py-3">
                            <span className={eyebrow}>02 · Your Resume</span>
                            <span
                                className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                                    resumeReady ? "text-link" : "text-muted"
                                }`}
                            >
                                {resumeReady ? "Attached" : "Required"}
                            </span>
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                            <Alert message={libraryError} className="mb-4" />

                            {savedResumes.length > 0 && (
                                <label className="mb-4 block text-sm font-medium text-fg">
                                    Use a saved resume
                                    <select
                                        value={resumeId}
                                        onChange={(e) => {
                                            setResumeId(e.target.value)
                                            if (e.target.value) setResumeFile(null)
                                        }}
                                        className={`mt-1.5 font-normal ${field}`}
                                    >
                                        <option value="">None: upload a file below</option>
                                        {savedResumes.map((resume) => (
                                            <option key={resume._id} value={resume._id}>
                                                {resume.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}

                            <FilePicker
                                file={resumeFile}
                                onChoose={chooseResume}
                                onRemove={() => setResumeFile(null)}
                            />

                            <div className="my-5 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                <span className="h-px flex-1 bg-line" />
                                <span>Or summary</span>
                                <span className="h-px flex-1 bg-line" />
                            </div>

                            <label className="block text-sm font-medium text-fg">
                                Or describe yourself instead
                                <textarea
                                    rows={4}
                                    value={selfDescription}
                                    onChange={(e) => setSelfDescription(e.target.value)}
                                    placeholder="Quick candidate summary..."
                                    className={`mt-1.5 font-normal ${field}`}
                                />
                            </label>
                            <p
                                className={`mt-2 text-right font-mono text-[11px] ${
                                    selfDescription.length > MAX_SUMMARY_CHARS
                                        ? "font-semibold text-danger"
                                        : "text-muted"
                                }`}
                            >
                                {selfDescription.length.toLocaleString()} / {MAX_SUMMARY_CHARS.toLocaleString()}
                            </p>
                        </div>
                    </section>
                </fieldset>

                <Alert message={error} className="mt-5" />

                <div className="mt-5 flex flex-col justify-between gap-4 rounded-lg border border-line bg-card px-5 py-4 sm:flex-row sm:items-center">
                    <p className="text-xs leading-relaxed text-muted">
                        Text entered here is sent to Google’s Gemini to produce the report. PDF files themselves are not kept.
                    </p>
                    <button type="submit" disabled={busy} className={`shrink-0 ${primary} !px-5 !py-2.5`}>
                        {busy ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                                Working...
                            </>
                        ) : (
                            <>
                                Analyse resume
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </>
                        )}
                    </button>
                </div>

                {busy && (
                    <div role="status" className="mt-4 rounded-lg border border-line bg-card px-5 py-4">
                        <div className="flex items-center gap-3.5">
                            <Loader2
                                className="h-5 w-5 shrink-0 animate-spin text-link motion-reduce:animate-none"
                                aria-hidden="true"
                            />
                            <p className="text-sm text-fg">
                                {uploading
                                    ? `Uploading your resume: ${uploaded}%`
                                    : "Analysing requirements against your resume. Keep this page open to go straight to the report."}
                            </p>
                        </div>
                        {uploading && (
                            <div className="mt-3 h-1.5 overflow-hidden rounded-[2px] bg-subtle">
                                <div
                                    className="h-full bg-primary transition-all duration-200"
                                    style={{ width: `${uploaded}%` }}
                                />
                            </div>
                        )}
                    </div>
                )}
            </form>
        </div>
    )
}

export default Analyze

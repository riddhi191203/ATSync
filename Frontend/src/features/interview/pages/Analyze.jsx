import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useInterview } from "../hooks/useInterview"
import { listResumes } from "../../resumes/services/resumes.api"
import { useSeo } from "../../../shared/seo/useSeo"
import PageHeader from "../../../ui/PageHeader"
import { Alert } from "../../../ui/Status"
import { field, panel, primary } from "../../../ui/styles"

const MAX_RESUME_BYTES = 5 * 1024 * 1024
// Same limits as Backend/src/utils/resumeInput.js
const MAX_JOB_CHARS = 10000
const MAX_SUMMARY_CHARS = 5000

const size = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)

const FilePicker = ({ file, onChoose, onRemove }) => {
    const [dragging, setDragging] = useState(false)

    return (
        <>
            <label
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault()
                    setDragging(false)
                    onChoose(e.dataTransfer.files?.[0])
                }}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed p-6 text-center transition focus-within:border-primary hover:border-primary ${dragging ? "border-primary bg-primary/10" : "border-line-strong"}`}
            >
                <span aria-hidden className="material-symbols-outlined mb-2 text-3xl text-link">upload_file</span>
                <span className="text-sm font-semibold">{file ? "Choose a different PDF" : "Choose a PDF or drop it here"}</span>
                <span className="text-xs text-muted">PDF only, up to 5 MB</span>
                {/* Hidden from view, but still reachable with the keyboard. */}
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
                <p className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-subtle px-4 py-3 text-sm">
                    <span aria-hidden className="material-symbols-outlined text-success">task</span>
                    <span className="min-w-0 flex-1 break-all font-medium">{file.name}</span>
                    <span className="shrink-0 text-muted">{size(file.size)}</span>
                    <button type="button" onClick={onRemove} className="shrink-0 cursor-pointer py-1 text-muted hover:text-danger">Remove</button>
                </p>
            )}
        </>
    )
}

const Analyze = () => {
    useSeo({ title: "Resume analysis", description: "Compare your resume with a job description.", canonicalPath: "/analyze", robots: "noindex,nofollow" })

    const navigate = useNavigate()
    // The shared `loading` also covers fetching the report list, so this page keeps its own.
    const { generateReport } = useInterview()

    const [jobDescription, setJobDescription] = useState("")
    const [selfDescription, setSelfDescription] = useState("")
    const [resumeFile, setResumeFile] = useState(null)
    // My resumes can send one here, ready to use.
    const [resumeId, setResumeId] = useState(useLocation().state?.resumeId ?? "")
    const [savedResumes, setSavedResumes] = useState([])
    const [libraryError, setLibraryError] = useState("")
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)
    const [uploaded, setUploaded] = useState(null) // 0 to 100 while a file is being sent

    // Someone who has moved to another page is not pulled back when the report is ready.
    const here = useRef(true)
    useEffect(() => {
        here.current = true
        return () => { here.current = false }
    }, [])

    useEffect(() => {
        listResumes()
            .then((data) => setSavedResumes(data.resumes))
            .catch(() => setLibraryError("Your saved resumes could not be loaded. You can still upload one."))
    }, [])

    const chooseResume = (file) => {
        if (!file) return
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return setError("Only PDF resumes are supported.")
        if (file.size > MAX_RESUME_BYTES) return setError("That PDF is larger than 5 MB.")

        setError("")
        setResumeId("")
        setResumeFile(file)
    }

    const problem = () => {
        if (!jobDescription.trim()) return "Job description is required."
        if (jobDescription.length > MAX_JOB_CHARS) return "The job description is too long. Please shorten it."
        if (selfDescription.length > MAX_SUMMARY_CHARS) return "Your summary is too long. Please shorten it."
        if (!resumeFile && !resumeId && !selfDescription.trim()) return "Upload a resume or provide a candidate summary."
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
                onUploadProgress: ({ loaded, total }) => resumeFile && total && setUploaded(Math.round((loaded / total) * 100))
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

    return (
        <div className="mx-auto max-w-3xl">
            <PageHeader title="Resume analysis" description="Compare your resume with one job: a match score you can check, skill gaps, interview questions and a preparation plan." />

            <form onSubmit={submit} noValidate>
                <fieldset disabled={busy} className="min-w-0 space-y-6 disabled:opacity-60">
                    <section className={panel}>
                        <label className="block font-semibold">
                            Job description
                            <textarea
                                rows={8}
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                placeholder="Paste job description here..."
                                className={`mt-3 font-normal ${field}`}
                            />
                        </label>
                        <p className={`mt-2 text-right text-xs ${jobDescription.length > MAX_JOB_CHARS ? "font-semibold text-danger" : "text-muted"}`}>
                            {jobDescription.length} / {MAX_JOB_CHARS} characters
                        </p>
                    </section>

                    <section className={panel}>
                        <h2 className="font-semibold">Your resume</h2>

                        <Alert message={libraryError} className="mt-4" />
                        {savedResumes.length > 0 && (
                            <label className="mt-4 block text-sm text-fg-soft">
                                Use a saved resume
                                <select
                                    value={resumeId}
                                    onChange={(e) => {
                                        setResumeId(e.target.value)
                                        if (e.target.value) setResumeFile(null)
                                    }}
                                    className={`mt-1.5 ${field}`}
                                >
                                    <option value="">None: upload a file below</option>
                                    {savedResumes.map((resume) => <option key={resume._id} value={resume._id}>{resume.name}</option>)}
                                </select>
                            </label>
                        )}

                        <div className="mt-4">
                            <FilePicker file={resumeFile} onChoose={chooseResume} onRemove={() => setResumeFile(null)} />
                        </div>

                        <label className="mt-6 block text-sm text-fg-soft">
                            Or describe yourself instead
                            <textarea
                                rows={3}
                                value={selfDescription}
                                onChange={(e) => setSelfDescription(e.target.value)}
                                placeholder="Quick candidate summary..."
                                className={`mt-1.5 ${field}`}
                            />
                        </label>
                        <p className={`mt-2 text-right text-xs ${selfDescription.length > MAX_SUMMARY_CHARS ? "font-semibold text-danger" : "text-muted"}`}>
                            {selfDescription.length} / {MAX_SUMMARY_CHARS} characters
                        </p>
                    </section>
                </fieldset>

                <Alert message={error} className="mt-6" />

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-muted">What you enter is sent to Google’s Gemini to write the report.</p>
                    <button type="submit" disabled={busy} className={`shrink-0 ${primary}`}>{busy ? "Working..." : "Analyse resume"}</button>
                </div>

                {busy && (
                    <div role="status" className={`mt-6 flex items-center gap-4 ${panel}`}>
                        <span aria-hidden className="h-6 w-6 shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent motion-reduce:animate-none" />
                        <p className="text-sm">
                            {uploading ? `Uploading your resume: ${uploaded}%` : "Analysing. This can take a minute; keep this page open to go straight to the report."}
                        </p>
                    </div>
                )}
            </form>
        </div>
    )
}

export default Analyze

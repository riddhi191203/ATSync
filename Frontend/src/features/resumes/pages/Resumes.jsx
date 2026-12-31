import { useCallback, useEffect, useState } from "react"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState, Loading } from "../../../ui/Status"
import ConfirmButton from "../../../ui/ConfirmButton"
import * as api from "../services/resumes.api"

const field = "w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
const primary = "cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-wait disabled:opacity-60"
const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."
const day = (value) => new Date(value).toLocaleDateString()

const UploadForm = ({ onAdded }) => {
    const [name, setName] = useState("")
    const [file, setFile] = useState(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")

    const submit = async (event) => {
        event.preventDefault()
        const form = event.target
        setError("")
        if (!name.trim() || !file) {
            setError("Add a name and choose a PDF.")
            return
        }

        setBusy(true)
        try {
            await api.createResume(name, file)
            setName("")
            setFile(null)
            form.reset()
            await onAdded()
        } catch (err) {
            setError(message(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <form onSubmit={submit} noValidate className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6">
            <h2 className="text-lg font-semibold">Add a resume</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
                <label className="text-sm text-slate-300">
                    Name
                    <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Frontend roles" className={`mt-1.5 ${field}`} />
                </label>
                <label className="text-sm text-slate-300">
                    PDF file (up to 5 MB)
                    <input type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className={`mt-1.5 ${field}`} />
                </label>
                <button type="submit" disabled={busy} className={primary}>{busy ? "Saving..." : "Save resume"}</button>
            </div>
            <p className="mt-3 text-xs text-slate-500">The text of the PDF is saved to your account. The file itself is not kept.</p>
            <Alert message={error} className="mt-4" />
        </form>
    )
}

const ResumeCard = ({ resume, onChanged }) => {
    const [name, setName] = useState(null) // null: not renaming
    const [text, setText] = useState(null) // null: preview closed
    const [error, setError] = useState("")

    const run = async (action) => {
        setError("")
        try {
            await action()
            await onChanged()
        } catch (err) {
            setError(message(err))
        }
    }

    const toggleText = async () => {
        if (text !== null) return setText(null)
        setError("")
        try {
            const { resume: full } = await api.getResume(resume._id)
            setText(full.versions.at(-1).text)
        } catch (err) {
            setError(message(err))
        }
    }

    const rename = (event) => {
        event.preventDefault()
        run(async () => {
            await api.renameResume(resume._id, name)
            setName(null)
        })
    }

    return (
        <li className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6">
            {name === null ? (
                <div className="flex items-start justify-between gap-4">
                    <h2 className="min-w-0 break-words text-lg font-semibold">{resume.name}</h2>
                    <button type="button" onClick={() => setName(resume.name)} className="cursor-pointer text-sm text-sky-400 hover:text-sky-300">Rename</button>
                </div>
            ) : (
                <form onSubmit={rename} className="flex flex-wrap items-center gap-3">
                    <input aria-label="New name" autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} className={`${field} flex-1`} />
                    <button type="submit" className={primary}>Save</button>
                    <button type="button" onClick={() => setName(null)} className="cursor-pointer text-sm text-slate-400">Cancel</button>
                </form>
            )}

            <ol className="mt-4 divide-y divide-slate-800 text-sm">
                {resume.versions.map((version, index) => (
                    <li key={version._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <span className="min-w-0 break-all text-slate-300">
                            Version {index + 1}
                            {index === resume.versions.length - 1 && <span className="ml-2 text-xs text-sky-400">latest</span>}
                            <span className="ml-2 text-xs text-slate-500">{version.fileName} · {day(version.createdAt)}</span>
                        </span>
                        {resume.versions.length > 1 && (
                            <ConfirmButton label="Delete version" question={`Delete version ${index + 1}?`} onConfirm={() => run(() => api.deleteVersion(resume._id, version._id))} />
                        )}
                    </li>
                ))}
            </ol>

            <div className="mt-4 flex flex-wrap items-center gap-5">
                <label className="cursor-pointer text-sm font-semibold text-sky-400 focus-within:underline hover:text-sky-300">
                    Upload new version
                    <input
                        type="file"
                        accept=".pdf,application/pdf"
                        className="sr-only"
                        onChange={(e) => {
                            const file = e.target.files?.[0]
                            e.target.value = ""
                            if (file) run(() => api.addVersion(resume._id, file))
                        }}
                    />
                </label>
                <button type="button" onClick={toggleText} aria-expanded={text !== null} className="cursor-pointer text-sm text-slate-400 hover:text-white">
                    {text === null ? "View saved text" : "Hide text"}
                </button>
                <ConfirmButton label="Delete resume" question={`Delete "${resume.name}"?`} onConfirm={() => run(() => api.deleteResume(resume._id))} />
            </div>

            {text !== null && (
                <pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-[#020617] p-4 text-xs text-slate-400">{text}</pre>
            )}
            <Alert message={error} className="mt-4" />
        </li>
    )
}

const Resumes = () => {
    useSeo({ title: "Resumes", description: "Your saved resumes.", canonicalPath: "/resumes", robots: "noindex,nofollow" })

    const [resumes, setResumes] = useState(null)
    const [error, setError] = useState("")

    const load = useCallback(
        () => api.listResumes()
            .then((result) => {
                setResumes(result.resumes)
                setError("")
            })
            .catch((err) => setError(message(err))),
        []
    )

    useEffect(() => {
        load()
    }, [load])

    if (!resumes) {
        return error
            ? <ErrorState title="Could not load your resumes" text={error} onRetry={load} />
            : <Loading title="Loading resumes..." />
    }

    return (
        <>
            <h1 className="text-3xl font-black tracking-tight">Resumes</h1>
            <p className="mt-2 max-w-xl text-slate-400">Save a resume once, keep versions for different roles and pick one when you analyse a job.</p>

            <div className="mt-8">
                <UploadForm onAdded={load} />
            </div>

            <Alert message={error} className="mt-6" />

            {resumes.length === 0 ? (
                <p className="mt-8 rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-500">No saved resumes yet.</p>
            ) : (
                <ul className="mt-8 grid gap-6 lg:grid-cols-2">
                    {resumes.map((resume) => <ResumeCard key={resume._id} resume={resume} onChanged={load} />)}
                </ul>
            )}
        </>
    )
}

export default Resumes

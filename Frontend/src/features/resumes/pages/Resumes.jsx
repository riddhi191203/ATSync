import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import Dialog from "../../../ui/Dialog"
import { toast } from "../../../ui/toast"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert, ErrorState } from "../../../ui/Status"
import EmptyState from "../../../ui/EmptyState"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import ConfirmButton from "../../../ui/ConfirmButton"
import * as api from "../services/resumes.api"
import { diffLines } from "../diff"
import { control, field, primary, secondary, textButton } from "../../../ui/styles"

const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."
const day = (value) => new Date(value).toLocaleDateString()
const updated = (resume) => resume.versions.at(-1).createdAt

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
        <form onSubmit={submit} noValidate>
            <div className="mt-4 space-y-4">
                <label className="block text-sm text-fg-soft">
                    Name
                    <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Frontend roles" className={`mt-1.5 ${field}`} />
                </label>
                <label className="block text-sm text-fg-soft">
                    PDF file (up to 5 MB)
                    <input type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className={`mt-1.5 ${field}`} />
                </label>
                <button type="submit" disabled={busy} className={`w-full ${primary}`}>{busy ? "Saving..." : "Save resume"}</button>
            </div>
            <p className="mt-3 text-xs text-muted">The text of the PDF is saved to your account. The file itself is not kept.</p>
            <Alert message={error} className="mt-4" />
        </form>
    )
}

// The text as a sheet of paper. With an earlier version, the changes are marked on it.
const Sheet = ({ text, earlier }) => (
    <pre className="mx-auto min-h-[28rem] w-full max-w-[48rem] whitespace-pre-wrap break-words rounded-md border border-line bg-card px-6 py-8 font-sans text-sm leading-7 sm:px-12 sm:py-12">
        {earlier === null ? text : diffLines(earlier, text).map((line, index) => (
            <span
                key={index}
                className={`block min-h-7 ${line.type === "added" ? "bg-success/15" : line.type === "removed" ? "bg-danger/10 text-muted line-through" : ""}`}
            >
                {line.type !== "same" && <span className="sr-only">{line.type === "added" ? "Added: " : "Removed: "}</span>}
                {line.text}
            </span>
        ))}
    </pre>
)

/** One resume: its actions, its versions and the saved text. */
const Document = ({ resume, onChanged }) => {
    const [name, setName] = useState(null) // null: not renaming
    const [versions, setVersions] = useState(null) // with their text
    const [chosen, setChosen] = useState("") // "": the latest
    const [compare, setCompare] = useState(false)
    const [error, setError] = useState("")

    const latest = resume.versions.at(-1)._id
    useEffect(() => {
        api.getResume(resume._id)
            .then(({ resume: full }) => setVersions(full.versions))
            .catch((err) => setError(message(err)))
    }, [resume._id, latest, resume.versions.length])

    const run = async (action) => {
        setError("")
        try {
            await action()
            await onChanged()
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

    const found = versions?.findIndex((v) => v._id === chosen) ?? -1
    const index = found >= 0 ? found : (versions?.length ?? 0) - 1
    const version = versions?.[index]

    return (
        <section aria-label="Resume" className="min-w-0 overflow-hidden rounded-xl border border-line bg-card">
            <div className="border-b border-line p-4 sm:px-5">
                {name === null ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="min-w-0 break-words font-display text-lg font-semibold">{resume.name}</p>
                        <div className="flex flex-wrap items-center gap-2">
                            <Link to="/analyze" state={{ resumeId: resume._id }} className={primary}>Analyse<span className="sr-only"> {resume.name}</span></Link>
                            <label className={`focus-within:outline-2 focus-within:outline-link ${secondary}`}>
                                Upload new version
                                <input
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    className="sr-only"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0]
                                        e.target.value = ""
                                        if (file) {
                                            setChosen("")
                                            run(() => api.addVersion(resume._id, file))
                                        }
                                    }}
                                />
                            </label>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={rename} className="flex flex-wrap items-center gap-3">
                        <input aria-label="New name" autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} className={`min-w-0 flex-1 ${control}`} />
                        <button type="submit" className={primary}>Save</button>
                        <button type="button" onClick={() => setName(null)} className={textButton}>Cancel</button>
                    </form>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                    {versions && (
                        <select aria-label="Version" value={version?._id ?? ""} onChange={(e) => setChosen(e.target.value)} className={`max-w-full ${control} !py-1.5`}>
                            {versions.map((v, i) => (
                                <option key={v._id} value={v._id}>Version {i + 1}{i === versions.length - 1 ? " (latest)" : ""}, {day(v.createdAt)}</option>
                            ))}
                        </select>
                    )}
                    {index > 0 && (
                        <label className="flex min-h-6 items-center gap-2 text-fg-soft">
                            <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} className="h-4 w-4 accent-primary" />
                            Show changes since version {index}
                        </label>
                    )}
                    <button type="button" onClick={() => setName(resume.name)} className={textButton}>Rename</button>
                    {resume.versions.length > 1 && version && (
                        <ConfirmButton label="Delete version" question={`Delete version ${index + 1}?`} onConfirm={() => { setChosen(""); return run(() => api.deleteVersion(resume._id, version._id)) }} />
                    )}
                    <ConfirmButton label="Delete resume" question={`Delete "${resume.name}"?`} onConfirm={() => run(() => api.deleteResume(resume._id))} />
                </div>
                <Alert message={error} className="mt-3" />
            </div>

            <div className="bg-subtle p-3 sm:p-6">
                {version ? (
                    <>
                        <p className="mx-auto mb-2 max-w-[48rem] break-all text-xs text-muted">Text read from {version.fileName}</p>
                        <Sheet text={version.text} earlier={compare && index > 0 ? versions[index - 1].text : null} />
                    </>
                ) : !error && <p role="status" className="py-12 text-center text-sm text-muted">Opening...</p>}
            </div>
        </section>
    )
}

const Resumes = () => {
    useSeo({ title: "Resumes", description: "Your saved resumes.", canonicalPath: "/resumes", robots: "noindex,nofollow" })

    const [resumes, setResumes] = useState(null)
    const [error, setError] = useState("")
    const [adding, setAdding] = useState(false)
    const [query, setQuery] = useState("")
    const [sort, setSort] = useState("newest")
    const [selected, setSelected] = useState("")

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
            : <PageSkeleton label="Loading resumes" />
    }

    const listed = resumes
        .filter((resume) => resume.name.toLowerCase().includes(query.trim().toLowerCase()))
        .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : new Date(updated(b)) - new Date(updated(a))))
    const open = listed.find((resume) => resume._id === selected) ?? listed[0]

    return (
        <>
            <PageHeader title="Resumes" description="Save a resume once, keep versions for different roles and pick one when you analyse a job.">
                <button type="button" onClick={() => setAdding(true)} className={`shrink-0 ${primary}`}>Add resume</button>
            </PageHeader>

            {adding && (
                <Dialog title="Add a resume" onClose={() => setAdding(false)}>
                    <UploadForm onAdded={async () => { setAdding(false); toast("Resume saved."); await load() }} />
                </Dialog>
            )}

            <Alert message={error} className="mb-6" />

            {resumes.length === 0 ? (
                <EmptyState title="No saved resumes yet." text="Use “Add resume”, then choose it when you analyse a job." />
            ) : (
                <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
                    <div className="min-w-0">
                        {resumes.length > 1 && (
                            <div className="mb-3 space-y-2">
                                <input type="search" aria-label="Search resumes" placeholder="Search by name" value={query} onChange={(e) => setQuery(e.target.value)} className={field} />
                                <select aria-label="Sort resumes" value={sort} onChange={(e) => setSort(e.target.value)} className={field}>
                                    <option value="newest">Recently updated</option>
                                    <option value="name">Name</option>
                                </select>
                            </div>
                        )}
                        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
                            {listed.map((resume) => (
                                <li key={resume._id}>
                                    <h2 className="font-sans text-sm tracking-normal">
                                        <button
                                            type="button"
                                            aria-pressed={resume === open}
                                            onClick={() => setSelected(resume._id)}
                                            className={`block w-full cursor-pointer break-words px-4 py-3 text-left font-semibold focus-visible:-outline-offset-2 ${resume === open ? "bg-primary/10 shadow-[inset_3px_0_0_var(--primary)]" : "hover:bg-subtle"}`}
                                        >
                                            {resume.name}
                                        </button>
                                    </h2>
                                    <p className="sr-only">Updated {day(updated(resume))}</p>
                                </li>
                            ))}
                        </ul>
                        {listed.length === 0 && <p className="mt-3 text-sm text-muted">No resume has that name.</p>}
                    </div>
                    {open && <Document key={open._id} resume={open} onChanged={load} />}
                </div>
            )}
        </>
    )
}

export default Resumes

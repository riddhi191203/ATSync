import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { FileSearch, FileText, GitCompare, Minus, Plus, Upload } from "lucide-react"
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
import { control, eyebrow, field, primary, secondary, textButton } from "../../../ui/styles"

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
            <div className="space-y-4">
                <label className="block text-sm font-medium text-fg">
                    Name
                    <input
                        value={name}
                        maxLength={60}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Frontend roles"
                        className={`mt-1.5 font-normal ${field}`}
                    />
                </label>
                <label className="block text-sm font-medium text-fg">
                    PDF file (up to 5 MB)
                    <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className={`mt-1.5 font-normal ${field}`}
                    />
                </label>
                <button type="submit" disabled={busy} className={`w-full ${primary}`}>
                    {busy ? "Saving..." : "Save resume"}
                </button>
            </div>
            <p className="mt-3 text-xs text-muted">
                The text of the PDF is saved to your account. The file itself is not kept.
            </p>
            <Alert message={error} className="mt-4" />
        </form>
    )
}

const ZOOM_STEPS = [90, 100, 115]

// Crisp sheet of paper rendered over a subtle drafting desk.
const Sheet = ({ text, earlier, zoom }) => {
    const lines = earlier === null ? null : diffLines(earlier, text)
    const fontSize = zoom === 90 ? "text-[13px] leading-[1.65]" : zoom === 115 ? "text-[15.5px] leading-[1.78]" : "text-[14px] leading-[1.72]"

    return (
        <pre
            className={`mx-auto min-h-[30rem] w-full max-w-[50rem] whitespace-pre-wrap break-words rounded-md border border-line bg-paper-sheet px-6 py-8 font-sans text-fg sheet-shadow transition-all sm:px-12 sm:py-12 ${fontSize}`}
        >
            {lines === null
                ? text
                : lines.map((line, index) => (
                      <span
                          key={index}
                          className={`block min-h-[1.65em] px-2 -mx-2 rounded-[2px] ${
                              line.type === "added"
                                  ? "border-l-2 border-primary bg-accent-soft/75 text-fg"
                                  : line.type === "removed"
                                    ? "border-l-2 border-danger bg-danger-soft/70 text-muted line-through"
                                    : ""
                          }`}
                      >
                          {line.type !== "same" && (
                              <span className="sr-only">
                                  {line.type === "added" ? "Added: " : "Removed: "}
                              </span>
                          )}
                          {line.text}
                      </span>
                  ))}
        </pre>
    )
}

/** Document studio: actions toolbar, version control, diff toggle, zoom controls, and paper canvas. */
const Document = ({ resume, onChanged }) => {
    const [name, setName] = useState(null)
    const [versions, setVersions] = useState(null)
    const [chosen, setChosen] = useState("")
    const [compare, setCompare] = useState(false)
    const [zoomIdx, setZoomIdx] = useState(1)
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
    const zoom = ZOOM_STEPS[zoomIdx]

    return (
        <section aria-label="Resume" className="min-w-0 overflow-hidden rounded-lg border border-line bg-card">
            <div className="border-b border-line px-4 py-4 sm:px-6">
                {name === null ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className={eyebrow}>Document</p>
                            <h2 className="mt-0.5 break-words font-display text-3xl leading-none text-fg">
                                {resume.name}
                            </h2>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Link to="/analyze" state={{ resumeId: resume._id }} className={primary}>
                                <FileSearch className="h-4 w-4" aria-hidden="true" />
                                Analyse<span className="sr-only"> {resume.name}</span>
                            </Link>
                            <label className={`focus-within:outline-2 focus-within:outline-link ${secondary}`}>
                                <Upload className="h-4 w-4" aria-hidden="true" />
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
                    <form onSubmit={rename} className="flex flex-wrap items-center gap-2.5">
                        <input
                            aria-label="New name"
                            autoFocus
                            value={name}
                            maxLength={60}
                            onChange={(e) => setName(e.target.value)}
                            className={`min-w-0 flex-1 ${control}`}
                        />
                        <button type="submit" className={primary}>Save</button>
                        <button type="button" onClick={() => setName(null)} className={textButton}>Cancel</button>
                    </form>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t border-line/70 pt-3 text-sm">
                    {versions && (
                        <select
                            aria-label="Version"
                            value={version?._id ?? ""}
                            onChange={(e) => setChosen(e.target.value)}
                            className={`max-w-full ${control} !py-1.5 font-mono text-xs`}
                        >
                            {versions.map((v, i) => (
                                <option key={v._id} value={v._id}>
                                    Version {i + 1}{i === versions.length - 1 ? " (latest)" : ""}, {day(v.createdAt)}
                                </option>
                            ))}
                        </select>
                    )}

                    {index > 0 && (
                        <label className="flex min-h-6 cursor-pointer items-center gap-2 text-xs font-medium text-fg-soft">
                            <input
                                type="checkbox"
                                checked={compare}
                                onChange={(e) => setCompare(e.target.checked)}
                                className="h-3.5 w-3.5 accent-primary"
                            />
                            <GitCompare className="h-3.5 w-3.5 text-link" aria-hidden="true" />
                            Show changes since version {index}
                        </label>
                    )}

                    <div className="flex items-center gap-1 rounded-md border border-line bg-page p-0.5 sm:ml-auto" aria-label="Document zoom">
                        <button
                            type="button"
                            onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
                            disabled={zoomIdx === 0}
                            aria-label="Zoom out"
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-muted hover:bg-subtle hover:text-fg disabled:opacity-40"
                        >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="w-10 text-center font-mono text-[10px] text-fg-soft">{zoom}%</span>
                        <button
                            type="button"
                            onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
                            disabled={zoomIdx === ZOOM_STEPS.length - 1}
                            aria-label="Zoom in"
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-muted hover:bg-subtle hover:text-fg disabled:opacity-40"
                        >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                    <button type="button" onClick={() => setName(resume.name)} className={textButton}>
                        Rename
                    </button>
                    {resume.versions.length > 1 && version && (
                        <ConfirmButton
                            label="Delete version"
                            question={`Delete version ${index + 1}?`}
                            onConfirm={() => {
                                setChosen("")
                                return run(() => api.deleteVersion(resume._id, version._id))
                            }}
                        />
                    )}
                    <ConfirmButton
                        label="Delete resume"
                        question={`Delete "${resume.name}"?`}
                        onConfirm={() => run(() => api.deleteResume(resume._id))}
                    />
                </div>
                <Alert message={error} className="mt-3" />
            </div>

            <div className="paper-dots bg-subtle/60 p-4 sm:p-8">
                {version ? (
                    <>
                        <div className="mx-auto mb-3 flex max-w-[50rem] flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                            <span className="break-all">Text read from {version.fileName}</span>
                            <span>{compare && index > 0 ? "Diff mode active" : "Extracted text"}</span>
                        </div>
                        <Sheet
                            text={version.text}
                            earlier={compare && index > 0 ? versions[index - 1].text : null}
                            zoom={zoom}
                        />
                    </>
                ) : (
                    !error && <p role="status" className="py-12 text-center text-sm text-muted">Opening...</p>
                )}
            </div>
        </section>
    )
}

const Resumes = () => {
    useSeo({
        title: "Resumes",
        description: "Your saved resumes.",
        canonicalPath: "/resumes",
        robots: "noindex,nofollow",
    })

    const [resumes, setResumes] = useState(null)
    const [error, setError] = useState("")
    const [adding, setAdding] = useState(false)
    const [query, setQuery] = useState("")
    const [sort, setSort] = useState("newest")
    const [selected, setSelected] = useState("")

    const load = useCallback(
        () =>
            api.listResumes()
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
        .sort((a, b) =>
            sort === "name" ? a.name.localeCompare(b.name) : new Date(updated(b)) - new Date(updated(a))
        )
    const open = listed.find((resume) => resume._id === selected) ?? listed[0]

    return (
        <>
            <PageHeader
                eyebrow="Document Studio"
                title="Resumes"
                description="Save a resume once, track version history with line-by-line diffs and reuse any draft when analysing a job."
            >
                {resumes.length > 0 && (
                    <button type="button" onClick={() => setAdding(true)} className={primary}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add resume
                    </button>
                )}
            </PageHeader>

            {adding && (
                <Dialog title="Add a resume" onClose={() => setAdding(false)}>
                    <UploadForm
                        onAdded={async () => {
                            setAdding(false)
                            toast("Resume saved.")
                            await load()
                        }}
                    />
                </Dialog>
            )}

            <Alert message={error} className="mb-6" />

            {resumes.length === 0 ? (
                <EmptyState
                    icon={FileText}
                    title="No saved resumes yet."
                    text="Upload a PDF resume once, then reuse it across analyses and compare future revisions."
                >
                    <button type="button" onClick={() => setAdding(true)} className={primary}>
                        Add resume
                    </button>
                </EmptyState>
            ) : (
                <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
                    <div className="min-w-0">
                        <p className={`mb-2 ${eyebrow}`}>Library ({resumes.length})</p>
                        {resumes.length > 1 && (
                            <div className="mb-3 space-y-2">
                                <input
                                    type="search"
                                    aria-label="Search resumes"
                                    placeholder="Search by name…"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    className={field}
                                />
                                <select
                                    aria-label="Sort resumes"
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                    className={field}
                                >
                                    <option value="newest">Recently updated</option>
                                    <option value="name">Name</option>
                                </select>
                            </div>
                        )}
                        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-card">
                            {listed.map((resume) => {
                                const isSel = resume === open
                                return (
                                    <li key={resume._id}>
                                        <button
                                            type="button"
                                            aria-pressed={isSel}
                                            onClick={() => setSelected(resume._id)}
                                            className={`relative block w-full cursor-pointer break-words px-4 py-3.5 text-left transition-colors focus-visible:-outline-offset-2 ${
                                                isSel ? "bg-accent-soft/65" : "hover:bg-subtle/50"
                                            }`}
                                        >
                                            {isSel && (
                                                <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-primary" />
                                            )}
                                            <span className="block text-sm font-semibold text-fg">
                                                {resume.name}
                                            </span>
                                            <span className="mt-0.5 block font-mono text-[10px] text-muted">
                                                v{resume.versions.length} · Updated {day(updated(resume))}
                                            </span>
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                        {listed.length === 0 && (
                            <p className="mt-3 text-sm text-muted">No resume has that name.</p>
                        )}
                    </div>
                    {open && <Document key={open._id} resume={open} onChanged={load} />}
                </div>
            )}
        </>
    )
}

export default Resumes

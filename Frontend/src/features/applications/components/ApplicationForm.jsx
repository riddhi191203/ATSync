import { useEffect, useState } from "react"
import { listResumes } from "../../resumes/services/resumes.api"
import { Alert } from "../../../ui/Status"
import { dayOf, formatDay, stageLabel, STAGES } from "../stages"

const field = "mt-1.5 w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"

const valuesFrom = (application) => ({
    company: application.company ?? "",
    jobTitle: application.jobTitle ?? "",
    jobUrl: application.jobUrl ?? "",
    jobDescription: application.jobDescription ?? "",
    notes: application.notes ?? "",
    stage: application.stage ?? "saved",
    followUpAt: dayOf(application.followUpAt),
    resumeId: application.resumeId ?? ""
})

/** Adds an application, or edits one that has an _id. */
const ApplicationForm = ({ initial, onSave, onCancel }) => {
    const [values, setValues] = useState(() => valuesFrom(initial))
    const [resumes, setResumes] = useState([])
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")
    const editing = Boolean(initial._id)

    useEffect(() => {
        listResumes()
            .then((result) => setResumes(result.resumes))
            .catch(() => setError("Your saved resumes could not be loaded."))
    }, [])

    const set = (name) => (event) => setValues((current) => ({ ...current, [name]: event.target.value }))
    const known = resumes.some((resume) => resume._id === values.resumeId)
    // The resume sent with this application may since have been deleted.
    const gone = editing && initial.resumeId && !resumes.some((resume) => resume._id === initial.resumeId)

    const submit = async (event) => {
        event.preventDefault()
        setError("")
        if (!values.company.trim() || !values.jobTitle.trim()) {
            setError("Add the company and the job title.")
            return
        }

        const { resumeId, ...fields } = values
        if (editing) {
            if (resumeId !== (initial.resumeId ?? "")) fields.resumeId = resumeId
        } else {
            if (known) fields.resumeId = resumeId
            if (initial.reportId) fields.reportId = initial.reportId
        }

        setBusy(true)
        try {
            await onSave(fields)
        } catch (err) {
            setError(err.response?.data?.message || "Could not save. Please try again.")
            setBusy(false)
        }
    }

    return (
        <form onSubmit={submit} noValidate aria-label={editing ? "Edit application" : "New application"} className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6">
            <h2 className="text-lg font-semibold">{editing ? "Edit application" : "New application"}</h2>

            <div className="mt-4 grid gap-4 text-sm text-slate-300 md:grid-cols-2">
                <label>Company<input autoFocus value={values.company} maxLength={100} onChange={set("company")} className={field} /></label>
                <label>Job title<input value={values.jobTitle} maxLength={150} onChange={set("jobTitle")} className={field} /></label>
                <label>Job link<input type="url" value={values.jobUrl} maxLength={2000} placeholder="https://" onChange={set("jobUrl")} className={field} /></label>
                <label>
                    Stage
                    <select value={values.stage} onChange={set("stage")} className={field}>
                        {STAGES.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
                    </select>
                </label>
                <label>Follow up on<input type="date" value={values.followUpAt} onChange={set("followUpAt")} className={field} /></label>
                <label>
                    Resume sent
                    <select value={known || gone ? values.resumeId : ""} onChange={set("resumeId")} className={field}>
                        <option value="">None</option>
                        {gone && <option value={initial.resumeId}>{initial.resumeName} (deleted)</option>}
                        {resumes.map((resume) => <option key={resume._id} value={resume._id}>{resume.name}</option>)}
                    </select>
                </label>
                <label className="md:col-span-2">Notes<textarea rows={3} value={values.notes} maxLength={5000} onChange={set("notes")} className={field} /></label>
                <label className="md:col-span-2">Job description<textarea rows={5} value={values.jobDescription} maxLength={10000} onChange={set("jobDescription")} className={field} /></label>
            </div>

            {initial.stageHistory?.length > 0 && (
                <p className="mt-4 text-xs text-slate-500">
                    History: {initial.stageHistory.map((entry) => `${stageLabel(entry.stage)} ${formatDay(entry.at)}`).join(" → ")}
                </p>
            )}

            <Alert message={error} className="mt-4" />

            <div className="mt-5 flex flex-wrap items-center gap-4">
                <button type="submit" disabled={busy} className="cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-wait disabled:opacity-60">
                    {busy ? "Saving..." : "Save application"}
                </button>
                <button type="button" onClick={onCancel} className="cursor-pointer text-sm text-slate-400 hover:text-white">Cancel</button>
            </div>
        </form>
    )
}

export default ApplicationForm

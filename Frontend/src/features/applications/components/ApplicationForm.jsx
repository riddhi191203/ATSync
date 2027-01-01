import { useEffect, useState } from "react"
import { listResumes } from "../../resumes/services/resumes.api"
import { Alert } from "../../../ui/Status"
import { eyebrow, panel, primary, textButton, field as shared } from "../../../ui/styles"
import { dayOf, formatDay, stageLabel, STAGES } from "../stages"

const field = `mt-1.5 font-normal ${shared}`

const valuesFrom = (application) => ({
    company: application.company ?? "",
    jobTitle: application.jobTitle ?? "",
    jobUrl: application.jobUrl ?? "",
    jobDescription: application.jobDescription ?? "",
    notes: application.notes ?? "",
    stage: application.stage ?? "saved",
    followUpAt: dayOf(application.followUpAt),
    resumeId: application.resumeId ?? "",
})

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
        <form onSubmit={submit} noValidate aria-label={editing ? "Edit application" : "New application"} className={panel}>
            <p className={eyebrow}>{editing ? "Edit record" : "New record"}</p>
            <h2 className="mt-0.5 font-display text-2xl text-fg">
                {editing ? "Edit application" : "New application"}
            </h2>

            <div className="mt-5 grid gap-4 text-sm font-medium text-fg md:grid-cols-2">
                <label>
                    Company
                    <input autoFocus value={values.company} maxLength={100} onChange={set("company")} className={field} />
                </label>
                <label>
                    Job title
                    <input value={values.jobTitle} maxLength={150} onChange={set("jobTitle")} className={field} />
                </label>
                <label>
                    Job link
                    <input type="url" value={values.jobUrl} maxLength={2000} placeholder="https://" onChange={set("jobUrl")} className={field} />
                </label>
                <label>
                    Stage
                    <select value={values.stage} onChange={set("stage")} className={field}>
                        {STAGES.map((stage) => (
                            <option key={stage.id} value={stage.id}>{stage.label}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Follow up on
                    <input type="date" value={values.followUpAt} onChange={set("followUpAt")} className={field} />
                </label>
                <label>
                    Resume sent
                    <select value={known || gone ? values.resumeId : ""} onChange={set("resumeId")} className={field}>
                        <option value="">None</option>
                        {gone && <option value={initial.resumeId}>{initial.resumeName} (deleted)</option>}
                        {resumes.map((resume) => (
                            <option key={resume._id} value={resume._id}>{resume.name}</option>
                        ))}
                    </select>
                </label>
                <label className="md:col-span-2">
                    Notes
                    <textarea rows={3} value={values.notes} maxLength={5000} onChange={set("notes")} className={field} />
                </label>
                <label className="md:col-span-2">
                    Job description
                    <textarea rows={5} value={values.jobDescription} maxLength={10000} onChange={set("jobDescription")} className={field} />
                </label>
            </div>

            {initial.stageHistory?.length > 0 && (
                <p className="mt-4 font-mono text-[11px] text-muted">
                    History: {initial.stageHistory.map((entry) => `${stageLabel(entry.stage)} ${formatDay(entry.at)}`).join(", then ")}
                </p>
            )}

            <Alert message={error} className="mt-4" />

            <div className="mt-5 flex flex-wrap items-center gap-4">
                <button type="submit" disabled={busy} className={primary}>
                    {busy ? "Saving..." : "Save application"}
                </button>
                <button type="button" onClick={onCancel} className={textButton}>
                    Cancel
                </button>
            </div>
        </form>
    )
}

export default ApplicationForm

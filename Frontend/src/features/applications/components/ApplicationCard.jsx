import { Link } from "react-router"
import ConfirmButton from "../../../ui/ConfirmButton"
import { formatDay, isDue, STAGES } from "../stages"

const ApplicationCard = ({ application, onMove, onEdit, onDelete }) => (
    <li className="rounded-2xl border border-line bg-card p-4">
        <h3 className="break-words font-semibold">{application.jobTitle}</h3>
        <p className="break-words text-sm text-muted">{application.company}</p>

        {application.followUpAt && (
            <p className={`mt-2 text-xs ${isDue(application) ? "font-semibold text-warning" : "text-muted"}`}>
                {isDue(application) ? "Follow up due " : "Follow up "}{formatDay(application.followUpAt)}
            </p>
        )}
        {application.resumeName && <p className="mt-1 break-words text-xs text-muted">Resume: {application.resumeName}</p>}
        {application.notes && <p className="mt-2 line-clamp-3 break-words text-xs text-muted">{application.notes}</p>}

        <select
            aria-label={`Stage for ${application.jobTitle} at ${application.company}`}
            value={application.stage}
            onChange={(e) => onMove(application, e.target.value)}
            className="mt-3 w-full rounded-lg border border-line-strong bg-page px-3 py-2 text-sm text-fg outline-none focus:border-primary"
        >
            {STAGES.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
        </select>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <button type="button" onClick={() => onEdit(application)} className="cursor-pointer text-link hover:text-link">Edit</button>
            {application.jobUrl && <a href={application.jobUrl} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-fg">Job post</a>}
            {application.reportId && <Link to={`/interview/${application.reportId}`} className="text-muted hover:text-fg">Report</Link>}
            <ConfirmButton label="Delete" question="Delete this application?" onConfirm={() => onDelete(application)} />
        </div>
    </li>
)

export default ApplicationCard

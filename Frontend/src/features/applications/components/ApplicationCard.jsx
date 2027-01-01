import { Link } from "react-router"
import ConfirmButton from "../../../ui/ConfirmButton"
import { field, textButton, textLink } from "../../../ui/styles"
import { formatDay, isDue, STAGES } from "../stages"

// `drag` makes the card movable between board columns; the stage list does the same from the keyboard.
const ApplicationCard = ({ application, onMove, onEdit, onDelete, onOpen, drag }) => (
    <li {...drag} className={`rounded-xl border border-line bg-card p-4 ${drag ? "cursor-grab" : ""}`}>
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
            className={`mt-3 ${field}`}
        >
            {STAGES.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
        </select>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <button type="button" onClick={() => onOpen(application)} className={textLink}>Details</button>
            <button type="button" onClick={() => onEdit(application)} className={textLink}>Edit</button>
            {application.jobUrl && <a href={application.jobUrl} target="_blank" rel="noopener noreferrer" className={textButton}>Job post</a>}
            {application.reportId && <Link to={`/interview/${application.reportId}`} className={textButton}>Report</Link>}
            <ConfirmButton label="Delete" question="Delete this application?" onConfirm={() => onDelete(application)} />
        </div>
    </li>
)

export default ApplicationCard

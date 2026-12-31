import { Link } from "react-router"
import ConfirmButton from "../../../ui/ConfirmButton"
import { formatDay, isDue, STAGES } from "../stages"

const ApplicationCard = ({ application, onMove, onEdit, onDelete }) => (
    <li className="rounded-2xl border border-slate-800 bg-[#0f172a] p-4">
        <h3 className="break-words font-semibold">{application.jobTitle}</h3>
        <p className="break-words text-sm text-slate-400">{application.company}</p>

        {application.followUpAt && (
            <p className={`mt-2 text-xs ${isDue(application) ? "font-semibold text-amber-300" : "text-slate-500"}`}>
                {isDue(application) ? "Follow up due " : "Follow up "}{formatDay(application.followUpAt)}
            </p>
        )}
        {application.resumeName && <p className="mt-1 break-words text-xs text-slate-500">Resume: {application.resumeName}</p>}
        {application.notes && <p className="mt-2 line-clamp-3 break-words text-xs text-slate-400">{application.notes}</p>}

        <select
            aria-label={`Stage for ${application.jobTitle} at ${application.company}`}
            value={application.stage}
            onChange={(e) => onMove(application, e.target.value)}
            className="mt-3 w-full rounded-lg border border-slate-700 bg-[#020617] px-3 py-2 text-sm text-white outline-none focus:border-sky-500"
        >
            {STAGES.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
        </select>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <button type="button" onClick={() => onEdit(application)} className="cursor-pointer text-sky-400 hover:text-sky-300">Edit</button>
            {application.jobUrl && <a href={application.jobUrl} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">Job post</a>}
            {application.reportId && <Link to={`/interview/${application.reportId}`} className="text-slate-400 hover:text-white">Report</Link>}
            <ConfirmButton label="Delete" question="Delete this application?" onConfirm={() => onDelete(application)} />
        </div>
    </li>
)

export default ApplicationCard

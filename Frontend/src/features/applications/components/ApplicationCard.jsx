import { Link } from "react-router"
import { ArrowUpRight, CalendarClock } from "lucide-react"
import ConfirmButton from "../../../ui/ConfirmButton"
import { field, textButton, textLink } from "../../../ui/styles"
import { formatDay, isDue, STAGES } from "../stages"

const STAGE_TOP = {
    saved: "border-t-line-strong",
    applied: "border-t-fg-soft",
    interview: "border-t-warning",
    offer: "border-t-primary",
    rejected: "border-t-danger",
    withdrawn: "border-t-muted",
}

const ApplicationCard = ({ application, onMove, onEdit, onDelete, onOpen, drag }) => (
    <li
        {...drag}
        className={`rounded-lg border border-t-2 border-line bg-card p-4 transition-shadow hover:sheet-shadow ${
            STAGE_TOP[application.stage] || "border-t-line-strong"
        } ${drag ? "cursor-grab active:cursor-grabbing" : ""}`}
    >
        <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
                <h3 className="break-words text-[15px] font-semibold leading-snug text-fg">
                    {application.jobTitle}
                </h3>
                <p className="mt-0.5 break-words text-sm text-fg-soft">{application.company}</p>
            </div>
        </div>

        {application.followUpAt && (
            <p
                className={`mt-2.5 inline-flex items-center gap-1.5 rounded-[3px] px-2 py-0.5 font-mono text-[10px] ${
                    isDue(application)
                        ? "bg-warning-soft font-semibold text-warning"
                        : "bg-subtle text-muted"
                }`}
            >
                <CalendarClock className="h-3 w-3" aria-hidden="true" />
                {isDue(application) ? "Follow up due " : "Follow up "}
                {formatDay(application.followUpAt)}
            </p>
        )}

        {application.resumeName && (
            <p className="mt-2 break-words font-mono text-[10px] text-muted">
                Resume: {application.resumeName}
            </p>
        )}
        {application.notes && (
            <p className="mt-2 line-clamp-2 break-words text-xs leading-relaxed text-muted">
                {application.notes}
            </p>
        )}

        <select
            aria-label={`Stage for ${application.jobTitle} at ${application.company}`}
            value={application.stage}
            onChange={(e) => onMove(application, e.target.value)}
            className={`mt-3 !py-1.5 text-xs ${field}`}
        >
            {STAGES.map((stage) => (
                <option key={stage.id} value={stage.id}>{stage.label}</option>
            ))}
        </select>

        <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-line/70 pt-2.5 text-xs">
            <button type="button" onClick={() => onOpen(application)} className={`${textLink} !text-xs`}>
                Details
            </button>
            <button type="button" onClick={() => onEdit(application)} className={`${textLink} !text-xs`}>
                Edit
            </button>
            {application.jobUrl && (
                <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${textButton} !text-xs`}
                >
                    Job post
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
            )}
            {application.reportId && (
                <Link to={`/interview/${application.reportId}`} className={`${textButton} !text-xs`}>
                    Report
                </Link>
            )}
            <ConfirmButton
                label="Delete"
                question="Delete this application?"
                onConfirm={() => onDelete(application)}
                className="!text-xs ml-auto"
            />
        </div>
    </li>
)

export default ApplicationCard

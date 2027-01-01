import { useEffect, useState } from "react"
import { Link } from "react-router"
import { ArrowUpRight, FileText, Pencil } from "lucide-react"
import { Alert } from "../../../ui/Status"
import Drawer from "../../../ui/Drawer"
import { eyebrow, primary, secondary, textLink } from "../../../ui/styles"
import { getApplication } from "../services/applications.api"
import { formatDay, stageLabel } from "../stages"

/** Slide-over timeline dossier for a single application. */
const ApplicationDetails = ({ application, onClose, onEdit }) => {
    const [full, setFull] = useState(null)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        getApplication(application._id)
            .then((result) => setFull(result.application))
            .catch(() => setFailed(true))
    }, [application._id])

    return (
        <Drawer title="Application details" onClose={onClose}>
            <p className={eyebrow}>{application.company}</p>
            <h2 className="mt-1 break-words font-display text-3xl leading-[1.06] text-fg">
                {application.jobTitle}
            </h2>

            {failed && (
                <Alert message="The details could not be loaded. Close this and try again." className="mt-4" />
            )}

            {full && (
                <>
                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                        <button type="button" onClick={() => onEdit(application)} className={primary}>
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit application
                        </button>
                        {full.jobUrl && (
                            <a href={full.jobUrl} target="_blank" rel="noopener noreferrer" className={secondary}>
                                Job post
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        )}
                        {full.reportId && (
                            <Link to={`/interview/${full.reportId}`} className={textLink}>
                                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                Report
                            </Link>
                        )}
                    </div>

                    <div className="mt-7 border-t border-line pt-5">
                        <h3 className={`mb-4 ${eyebrow}`}>Timeline</h3>
                        <ol className="relative border-l border-line-strong pl-5">
                            {(full.stageHistory ?? []).map((entry, index) => (
                                <li key={index} className="relative pb-4 text-sm last:pb-0">
                                    <span
                                        aria-hidden="true"
                                        className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-[2px] border border-paper-sheet bg-primary"
                                    />
                                    <span className="font-semibold text-fg">{stageLabel(entry.stage)}</span>
                                    <span className="ml-2.5 font-mono text-[11px] text-muted">
                                        {formatDay(entry.at)}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>

                    {(full.followUpAt || full.resumeName) && (
                        <dl className="mt-6 grid grid-cols-[6rem_minmax(0,1fr)] gap-y-2 border-y border-line py-4 text-sm">
                            {full.followUpAt && (
                                <div className="contents">
                                    <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted self-center">
                                        Follow up
                                    </dt>
                                    <dd className="font-medium text-fg">{formatDay(full.followUpAt)}</dd>
                                </div>
                            )}
                            {full.resumeName && (
                                <div className="contents">
                                    <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted self-center">
                                        Resume sent
                                    </dt>
                                    <dd className="break-words font-medium text-fg">{full.resumeName}</dd>
                                </div>
                            )}
                        </dl>
                    )}

                    {[
                        ["Notes", full.notes],
                        ["Job description", full.jobDescription],
                    ].map(
                        ([label, text]) =>
                            text && (
                                <section key={label} className="mt-6">
                                    <h3 className={eyebrow}>{label}</h3>
                                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-fg-soft">
                                        {text}
                                    </p>
                                </section>
                            )
                    )}
                </>
            )}
        </Drawer>
    )
}

export default ApplicationDetails

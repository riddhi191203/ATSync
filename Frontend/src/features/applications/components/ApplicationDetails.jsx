import { useEffect, useState } from "react"
import { Link } from "react-router"
import { Alert } from "../../../ui/Status"
import Drawer from "../../../ui/Drawer"
import { primary, textLink } from "../../../ui/styles"
import { getApplication } from "../services/applications.api"
import { formatDay, stageLabel } from "../stages"

/** Everything kept about one application, with how it has moved. */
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
            <h2 className="break-words text-2xl font-semibold">{application.jobTitle}</h2>
            <p className="break-words text-fg-soft">{application.company}</p>

            {failed && <Alert message="The details could not be loaded. Close this and try again." className="mt-4" />}
            {full && (
                <>
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                        <button type="button" onClick={() => onEdit(application)} className={primary}>Edit application</button>
                        {full.jobUrl && <a href={full.jobUrl} target="_blank" rel="noopener noreferrer" className={textLink}>Job post</a>}
                        {full.reportId && <Link to={`/interview/${full.reportId}`} className={textLink}>Report</Link>}
                    </div>

                    <h3 className="mt-7 font-semibold">Timeline</h3>
                    <ol className="mt-3 border-l border-line-strong">
                        {(full.stageHistory ?? []).map((entry, index) => (
                            <li key={index} className="relative pb-4 pl-5 text-sm last:pb-0">
                                <span aria-hidden className="absolute -left-[5px] top-1.5 h-[9px] w-[9px] rounded-full bg-primary" />
                                <span className="font-medium">{stageLabel(entry.stage)}</span>
                                <span className="ml-2 text-muted">{formatDay(entry.at)}</span>
                            </li>
                        ))}
                    </ol>
                    {full.followUpAt && <p className="mt-4 text-sm text-fg-soft">Follow up on {formatDay(full.followUpAt)}</p>}
                    {full.resumeName && <p className="mt-1 break-words text-sm text-fg-soft">Resume sent: {full.resumeName}</p>}

                    {[ [ "Notes", full.notes ], [ "Job description", full.jobDescription ] ].map(([ label, text ]) => text && (
                        <section key={label} className="mt-6">
                            <h3 className="font-semibold">{label}</h3>
                            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-fg-soft">{text}</p>
                        </section>
                    ))}
                </>
            )}
        </Drawer>
    )
}

export default ApplicationDetails

import { control, textButton, textLink } from "../../../ui/styles"
import { formatDay, isDue, STAGES } from "../stages"

const cell = "px-4 py-3 align-middle"

/** The same applications as rows, for comparing many at once. */
const ApplicationTable = ({ applications, onMove, onEdit, onOpen }) => (
    <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-card" tabIndex={0} role="region" aria-label="Applications table">
        <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line text-xs text-muted">
                <tr>{[ "Role", "Company", "Stage", "Follow up" ].map((name) => <th key={name} scope="col" className={`font-medium ${cell}`}>{name}</th>)}<th scope="col" className={cell}><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
                {applications.map((a) => (
                    <tr key={a._id} className="hover:bg-subtle">
                        <td className={cell}><button type="button" onClick={() => onOpen(a)} className={`text-left ${textLink} !text-fg`}>{a.jobTitle}</button></td>
                        <td className={cell}>{a.company}</td>
                        <td className={cell}>
                            <select aria-label={`Stage for ${a.jobTitle} at ${a.company}`} value={a.stage} onChange={(e) => onMove(a, e.target.value)} className={`${control} !py-1.5`}>
                                {STAGES.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
                            </select>
                        </td>
                        <td className={`${cell} ${isDue(a) ? "font-semibold text-warning" : "text-muted"}`}>{a.followUpAt ? formatDay(a.followUpAt) : "Not set"}</td>
                        <td className={cell}><button type="button" onClick={() => onEdit(a)} className={textButton}>Edit</button></td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
)

export default ApplicationTable

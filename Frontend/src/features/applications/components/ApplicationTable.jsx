import { control, textButton, textLink } from "../../../ui/styles"
import { formatDay, isDue, STAGES } from "../stages"

const cell = "px-4 py-3 align-middle"

/** Compact ledger table for scanning many applications at once. */
const ApplicationTable = ({ applications, onMove, onEdit, onOpen }) => (
    <div
        className="mt-4 overflow-x-auto rounded-lg border border-line bg-card"
        tabIndex={0}
        role="region"
        aria-label="Applications table"
    >
        <table className="w-full min-w-[42rem] text-left text-sm">
            <thead className="border-b border-line bg-subtle/50 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                <tr>
                    {["Role", "Company", "Stage", "Follow up"].map((name) => (
                        <th key={name} scope="col" className={`font-medium ${cell}`}>
                            {name}
                        </th>
                    ))}
                    <th scope="col" className={cell}>
                        <span className="sr-only">Actions</span>
                    </th>
                </tr>
            </thead>
            <tbody className="divide-y divide-line">
                {applications.map((a) => (
                    <tr key={a._id} className="transition-colors hover:bg-subtle/40">
                        <td className={cell}>
                            <button
                                type="button"
                                onClick={() => onOpen(a)}
                                className={`text-left font-semibold ${textLink} !text-fg hover:!text-link`}
                            >
                                {a.jobTitle}
                            </button>
                        </td>
                        <td className={`${cell} text-fg-soft`}>{a.company}</td>
                        <td className={cell}>
                            <select
                                aria-label={`Stage for ${a.jobTitle} at ${a.company}`}
                                value={a.stage}
                                onChange={(e) => onMove(a, e.target.value)}
                                className={`${control} !py-1.5 text-xs`}
                            >
                                {STAGES.map((stage) => (
                                    <option key={stage.id} value={stage.id}>{stage.label}</option>
                                ))}
                            </select>
                        </td>
                        <td
                            className={`${cell} font-mono text-xs ${
                                isDue(a) ? "font-semibold text-warning" : "text-muted"
                            }`}
                        >
                            {a.followUpAt ? formatDay(a.followUpAt) : "Not set"}
                        </td>
                        <td className={`${cell} text-right`}>
                            <button type="button" onClick={() => onEdit(a)} className={`${textButton} !text-xs`}>
                                Edit
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
)

export default ApplicationTable

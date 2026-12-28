import { PASSWORD_RULES, passwordStrength } from "../../../lib/validators"

const LABELS = ["Too weak", "Too weak", "Weak", "Fair", "Good", "Strong"]
const COLORS = ["bg-slate-700", "bg-rose-500", "bg-rose-500", "bg-amber-400", "bg-sky-400", "bg-emerald-400"]

const PasswordChecklist = ({ value }) => {
    const score = passwordStrength(value)

    return (
        <div className="mt-3" aria-live="polite">
            <div className="flex items-center gap-3">
                <div className="flex flex-1 gap-1.5">
                    {PASSWORD_RULES.map((rule, index) => (
                        <span
                            key={rule.id}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${index < score ? COLORS[score] : "bg-slate-800"}`}
                        />
                    ))}
                </div>
                <span className="w-16 text-right text-xs font-semibold text-slate-400">{value ? LABELS[score] : ""}</span>
            </div>

            <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {PASSWORD_RULES.map((rule) => {
                    const met = rule.test(value)
                    return (
                        <li key={rule.id} className={`flex items-center gap-2 text-xs ${met ? "text-emerald-400" : "text-slate-500"}`}>
                            <span className="material-symbols-outlined text-[16px]">{met ? "check_circle" : "radio_button_unchecked"}</span>
                            {rule.label}
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

export default PasswordChecklist

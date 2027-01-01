import { Check, Circle } from "lucide-react"
import { PASSWORD_RULES, passwordStrength } from "../../../lib/validators"

const LABELS = ["Too weak", "Too weak", "Weak", "Fair", "Good", "Strong"]
const COLORS = ["bg-line-strong", "bg-danger-solid", "bg-danger-solid", "bg-warning", "bg-primary/70", "bg-primary"]

const PasswordChecklist = ({ value }) => {
    const score = passwordStrength(value)

    return (
        <div className="mt-3" aria-live="polite">
            <div className="flex items-center gap-3">
                <div className="flex flex-1 gap-1">
                    {PASSWORD_RULES.map((rule, index) => (
                        <span
                            key={rule.id}
                            className={`h-1 flex-1 rounded-[2px] transition-colors ${
                                index < score ? COLORS[score] : "bg-subtle"
                            }`}
                        />
                    ))}
                </div>
                <span className="w-16 text-right font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-muted">
                    {value ? LABELS[score] : ""}
                </span>
            </div>

            <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {PASSWORD_RULES.map((rule) => {
                    const met = rule.test(value)
                    return (
                        <li
                            key={rule.id}
                            className={`flex items-center gap-1.5 text-xs ${met ? "text-link" : "text-muted"}`}
                        >
                            {met ? (
                                <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                            ) : (
                                <Circle className="h-3 w-3 shrink-0 opacity-60" strokeWidth={1.75} aria-hidden="true" />
                            )}
                            {rule.label}
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

export default PasswordChecklist

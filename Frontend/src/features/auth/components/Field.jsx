import FieldError from "./FieldError"

/** A labelled control with its own error underneath. `aside` sits on the label's line. */
const Field = ({ id, label, error, aside, children }) => (
    <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <label htmlFor={id} className="text-sm font-medium">{label}</label>
            {aside}
        </div>
        {children}
        <FieldError message={error} />
    </div>
)

export default Field
